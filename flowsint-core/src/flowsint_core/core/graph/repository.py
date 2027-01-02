"""
Graph database repository for Neo4j operations.

This module provides a repository pattern implementation for Neo4j,
handling raw GraphDict object and operations with batching support.
"""

import logging
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Tuple

from .connection import Neo4jConnection
from .types import GraphDict

logger = logging.getLogger(__name__)

# Names safe to write into a query. Neo4j can't use an index on a dynamic label.
_SAFE_LABEL = re.compile(r"[A-Za-z_][A-Za-z0-9_]*\Z")


class Neo4jGraphRepository:
    """
    Neo4j main implementation of the graph repository.

    This class follows the Repository pattern, providing a clean abstraction
    over Neo4j operations and handling batching for improved performance.

    Implements GraphRepositoryProtocol for dependency injection.
    """

    def __init__(self, neo4j_connection: Optional[Neo4jConnection] = None):
        """
        Initialize the graph repository.

        Args:
            neo4j_connection: Optional Neo4j connection instance.
                             If None, uses the singleton instance.
        """
        self._connection = neo4j_connection or Neo4jConnection.get_instance()
        self._batch_operations: List[Tuple[str, Dict[str, Any]]] = []
        self._batch_size = 100

    def create_node(
        self,
        node_obj: GraphDict,
        sketch_id: str,
    ) -> Optional[str]:
        """
        Create or update a single node in Neo4j.

        Supported signature:
        1. GraphDict object: create_node(obj)

        Args:
            node_obj: a GraphDict object
            sketch_id: str

        Returns:
            Element ID of created/updated node
        """
        if not self._connection:
            return None

        query, params = self._build_node_query(node_obj, sketch_id)
        result = self._connection.query(query, params)
        return result[0]["id"] if result else None

    def create_relationship(
        self,
        rel_obj: GraphDict,
        sketch_id: str,
    ) -> None:
        """
        Create a relationship between two nodes.

        Supports one signature:
         - Pydantic objects: create_relationship(relation, sketch_id="...")

        Args:
            rel_obj: the GraphDict object
            sketch_id: Investigation sketch ID (required)
        """
        if not self._connection:
            return

        query, params = self._build_relationship_query(rel_obj, sketch_id)

        self._connection.execute_write(query, params)

    def add_to_batch(self, operation_type: str, **kwargs: Any) -> None:
        """
        Add an operation to the batch queue.

        Args:
            operation_type: Type of operation ("node" or "relationship")
            **kwargs: Operation parameters
        """
        if operation_type == "node":
            query, params = self._build_node_query(**kwargs)
        elif operation_type == "relationship":
            query, params = self._build_relationship_query(**kwargs)
        else:
            raise ValueError(f"Unknown operation type: {operation_type}")

        self._batch_operations.append((query, params))

        # Auto-flush if batch is full
        if len(self._batch_operations) >= self._batch_size:
            self.flush_batch()

    def _build_node_query(
        self, node_obj: GraphDict, sketch_id: str
    ) -> Tuple[str, Dict[str, Any]]:
        node_label = node_obj.get("nodeLabel")
        node_type = node_obj.get("nodeType")

        # paramètres Neo4j
        params = {
            "props": node_obj,  # flat with keys containing "."
            "node_type": node_type,
            "node_label": node_label,
            "sketch_id": sketch_id,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }

        query = """
        MERGE (n:$($node_type) { nodeLabel: $node_label, sketch_id: $sketch_id })
        ON CREATE SET n.created_at = $created_at
        SET n += $props, n.sketch_id = $sketch_id
        SET n.deleted_at = null
        RETURN elementId(n) AS id
        """

        return query, params

    def _build_relationship_query(
        self,
        rel_obj: GraphDict,
        sketch_id: str,
    ) -> Tuple[str, Dict[str, Any]]:
        from_type = rel_obj["from_type"]
        from_label = rel_obj["from_label"]
        to_type = rel_obj["to_type"]
        to_label = rel_obj["to_label"]
        rel_label = rel_obj["rel_label"]

        params = {
            "from_type": from_type,
            "to_type": to_type,
            "rel_label": rel_label,
            "from_label": from_label,
            "to_label": to_label,
            "sketch_id": sketch_id,
            "props": rel_obj,
        }

        query = """
        MATCH (from:$($from_type) {nodeLabel: $from_label, sketch_id: $sketch_id})
        WHERE from.deleted_at IS NULL
        MATCH (to:$($to_type) {nodeLabel: $to_label, sketch_id: $sketch_id})
        WHERE to.deleted_at IS NULL
        MERGE (from)-[r:$($rel_label) {sketch_id: $sketch_id}]->(to)
        SET r += $props, r.sketch_id = $sketch_id
        SET r.deleted_at = null
        """

        return query, params

    def flush_batch(self) -> None:
        """Execute all batched operations in a single transaction."""
        if not self._batch_operations:
            return

        if not self._connection:
            self._batch_operations.clear()
            return

        try:
            self._connection.execute_batch(self._batch_operations)
        finally:
            self._batch_operations.clear()

    def clear_batch(self) -> None:
        """Clear the batch without executing."""
        self._batch_operations.clear()

    def set_batch_size(self, size: int) -> None:
        """
        Set the batch size for auto-flushing.

        Args:
            size: Number of operations to batch before auto-flush
        """
        if size < 1:
            raise ValueError("Batch size must be at least 1")
        self._batch_size = size

    def batch_create_nodes(
        self,
        nodes: List[GraphDict],
        sketch_id: str,
    ) -> Dict[str, Any]:
        """
        Create multiple nodes in a single batch transaction.

        Args:
            nodes: List of GraphDict model instances to insert
            sketch_id: investigation sketch id

        Returns:
            Dictionary with:
                - nodes_created: Number of successfully created nodes
                - node_ids: List of created node element IDs
                - errors: List of error messages for failed nodes
        """
        if not self._connection:
            return {
                "nodes_created": 0,
                "node_ids": [],
                "errors": ["No database connection"],
            }

        if not nodes:
            return {"nodes_created": 0, "node_ids": [], "errors": []}

        # One UNWIND query per node type
        rows_by_type: Dict[str, List[Dict[str, Any]]] = {}
        for idx, node_obj in enumerate(nodes):
            rows_by_type.setdefault(str(node_obj.get("nodeType") or ""), []).append(
                {
                    "idx": idx,
                    "node_label": node_obj.get("nodeLabel"),
                    "props": node_obj,
                }
            )

        errors: List[str] = []
        created_at = datetime.now(timezone.utc).isoformat()
        batch_operations = []
        for node_type, rows in rows_by_type.items():
            label = "$($node_type)"
            if _SAFE_LABEL.match(node_type):
                label = f"`{node_type}`"
                self._ensure_node_index(label)
            query = f"""
            UNWIND $rows AS row
            MERGE (n:{label} {{ nodeLabel: row.node_label, sketch_id: $sketch_id }})
            ON CREATE SET n.created_at = $created_at
            SET n += row.props, n.sketch_id = $sketch_id
            SET n.deleted_at = null
            RETURN row.idx AS idx, elementId(n) AS id
            """
            params = {
                "rows": rows,
                "node_type": node_type,
                "sketch_id": sketch_id,
                "created_at": created_at,
            }
            batch_operations.append((query, params))

        try:
            # Execute all operations in a single transaction
            results = self._connection.execute_batch(batch_operations)
            created = sorted(
                (row for result in results for row in result),
                key=lambda row: row["idx"],
            )
            node_ids = [row["id"] for row in created]

            return {
                "nodes_created": len(node_ids),
                "node_ids": node_ids,
                "errors": errors,
            }
        except Exception as e:
            errors.append(f"Batch execution failed: {str(e)}")
            return {"nodes_created": 0, "node_ids": [], "errors": errors}

    def _ensure_node_index(self, label: str) -> None:
        """Index the MERGE key, or every write scans all nodes of that type."""
        try:
            self._connection.execute_write(
                f"CREATE INDEX IF NOT EXISTS FOR (n:{label}) ON (n.sketch_id, n.nodeLabel)"
            )
            self._connection.execute_write("CALL db.awaitIndexes(30)")
        except Exception as e:
            # The write still works without it, only slower.
            logger.warning(f"Could not create the index on {label}: {e}")

    def batch_create_edges(
        self,
        edges: List[Dict[str, Any]],
        sketch_id: str,
    ) -> Dict[str, Any]:
        """
        Create multiple edges/relationships in a single batch transaction.

        Args:
            edges: List of edge dictionaries, each with:
                - rel_obj: Source node GraphDict model

        Returns:
            Dictionary with:
                - edges_created: Number of successfully created edges
                - errors: List of error messages for failed edges
        """
        if not self._connection:
            return {"edges_created": 0, "errors": ["No database connection"]}

        if not edges:
            return {"edges_created": 0, "errors": []}

        # Build all queries
        batch_operations = []
        errors = []

        for idx, edge in enumerate(edges):
            try:
                query, params = self._build_relationship_query(
                    rel_obj=edge, sketch_id=sketch_id
                )
                batch_operations.append((query, params))
            except Exception as e:
                errors.append(f"Edge {idx}: {str(e)}")

        # Execute batch
        if not batch_operations:
            return {"edges_created": 0, "errors": errors}

        try:
            # Execute all operations in a single transaction
            self._connection.execute_batch(batch_operations)

            return {
                "edges_created": len(batch_operations),
                "errors": errors,
            }
        except Exception as e:
            errors.append(f"Batch execution failed: {str(e)}")
            return {"edges_created": 0, "errors": errors}

    def batch_create_edges_by_element_id(
        self,
        edges: List[GraphDict],
        sketch_id: str,
    ) -> GraphDict:
        """
        Create multiple edges/relationships using element IDs in a single batch transaction.

        This method is more reliable than batch_create_edges when you have the element IDs,
        as it doesn't need to match nodes by their properties.

        Args:
            edges: List of edge dictionaries, each with:
                - from_element_id: Source node element ID
                - to_element_id: Target node element ID
                - rel_label: Relationship type/label
                - properties: Optional dict of relationship properties
            sketch_id: Investigation sketch ID

        Returns:
            Dictionary with:
                - edges_created: Number of successfully created edges
                - errors: List of error messages for failed edges
        """
        if not self._connection:
            return {"edges_created": 0, "errors": ["No database connection"]}

        if not edges:
            return {"edges_created": 0, "errors": []}

        # One UNWIND query per relationship type: a distinct query text per edge
        # would make Neo4j plan every one of them again.
        rows_by_shape: Dict[Tuple[str, Tuple[str, ...]], List[Dict[str, Any]]] = {}
        errors = []

        for idx, edge in enumerate(edges):
            if not edge.get("from_element_id") or not edge.get("to_element_id"):
                errors.append(
                    f"Edge {idx}: Missing required fields (from_element_id or to_element_id)"
                )
                continue

            row = {**edge, "sketch_id": sketch_id}
            shape = (edge.get("rel_label") or "RELATED_TO", tuple(row))
            rows_by_shape.setdefault(shape, []).append(row)

        batch_operations = []
        for (rel_type, keys), rows in rows_by_shape.items():
            rel_props = ", ".join(f"{k}: row.{k}" for k in keys)
            query = f"""
            UNWIND $rows AS row
            MATCH (from) WHERE elementId(from) = row.from_element_id AND from.sketch_id = $sketch_id
            MATCH (to) WHERE elementId(to) = row.to_element_id AND to.sketch_id = $sketch_id
            MERGE (from)-[r:$($rel_type) {{{rel_props}}}]->(to)
            """
            params = {"rows": rows, "rel_type": rel_type, "sketch_id": sketch_id}
            batch_operations.append((query, params))

        # Execute batch
        if not batch_operations:
            return {"edges_created": 0, "errors": errors}

        try:
            # Execute all operations in a single transaction
            self._connection.execute_batch(batch_operations)

            return {
                "edges_created": sum(len(rows) for rows in rows_by_shape.values()),
                "errors": errors,
            }
        except Exception as e:
            errors.append(f"Batch execution failed: {str(e)}")
            return {"edges_created": 0, "errors": errors}

    def update_node(
        self, element_id: str, updates: GraphDict, sketch_id: str
    ) -> Optional[str]:
        if not self._connection:
            return None

        query = """
        MATCH (n)
        WHERE elementId(n) = $element_id AND n.sketch_id = $sketch_id AND n.deleted_at IS NULL
        SET n += $props, n.sketch_id = $sketch_id
        RETURN elementId(n) AS id
        """

        params = {
            "element_id": element_id,
            "sketch_id": sketch_id,
            "props": updates,
        }

        result = self._connection.query(query, params)
        return result[0]["id"] if result else None

    def delete_nodes(self, node_ids: List[str], sketch_id: str) -> int:
        """
        Soft delete nodes by their element IDs.

        Args:
            node_ids: List of Neo4j element IDs
            sketch_id: Investigation sketch ID (for safety)

        Returns:
            Number of nodes soft-deleted
        """
        if not self._connection or not node_ids:
            return 0

        query = """
        UNWIND $node_ids AS node_id
        MATCH (n)
        WHERE elementId(n) = node_id AND n.sketch_id = $sketch_id AND n.deleted_at IS NULL
        OPTIONAL MATCH (n)-[r]-()
        WHERE r.sketch_id = $sketch_id AND r.deleted_at IS NULL
        SET n.deleted_at = $deleted_at
        SET r.deleted_at = $deleted_at
        RETURN count(DISTINCT n) as deleted_count
        """

        result = self._connection.query(
            query,
            {
                "node_ids": node_ids,
                "sketch_id": sketch_id,
                "deleted_at": datetime.now(timezone.utc).isoformat(),
            },
        )
        return result[0]["deleted_count"] if result else 0

    def delete_relationships(self, relationship_ids: List[str], sketch_id: str) -> int:
        """
        Soft delete relationships by their element IDs.

        Args:
            relationship_ids: List of Neo4j element IDs
            sketch_id: Investigation sketch ID (for safety)

        Returns:
            Number of relationships soft-deleted
        """
        if not self._connection or not relationship_ids:
            return 0

        query = """
        UNWIND $relationship_ids AS rel_id
        MATCH ()-[r]->()
        WHERE elementId(r) = rel_id AND r.sketch_id = $sketch_id AND r.deleted_at IS NULL
        SET r.deleted_at = $deleted_at
        RETURN count(r) as deleted_count
        """

        result = self._connection.query(
            query,
            {
                "relationship_ids": relationship_ids,
                "sketch_id": sketch_id,
                "deleted_at": datetime.now(timezone.utc).isoformat(),
            },
        )
        return result[0]["deleted_count"] if result else 0

    def delete_all_sketch_nodes(self, sketch_id: str) -> int:
        """
        Permanently delete all nodes and relationships for a sketch.

        Unlike delete_nodes, this also removes soft-deleted nodes: it runs when
        the sketch itself is deleted, so nothing could restore them afterwards.

        Args:
            sketch_id: Investigation sketch ID

        Returns:
            Number of nodes deleted
        """
        if not self._connection:
            return 0

        # Deletes in batches of 1000 nodes. IN TRANSACTIONS needs an auto-commit
        # transaction, so this has to go through query(), not execute_write().
        query = """
        MATCH (n {sketch_id: $sketch_id})
        CALL (n) {
            DETACH DELETE n
        } IN TRANSACTIONS
        RETURN count(*) as deleted_count
        """

        result = self._connection.query(query, {"sketch_id": sketch_id})
        return result[0]["deleted_count"] if result else 0

    def get_sketch_graph(
        self, sketch_id: str, limit: int = 100000
    ) -> Dict[str, List[Dict[str, Any]]]:
        """
        Get all nodes and edges for a sketch.

        Args:
            sketch_id: Investigation sketch ID
            limit: Maximum number of nodes to return

        Returns:
            Dictionary with 'nodes' and 'edges' lists
        """
        if not self._connection:
            return {"nodes": [], "edges": []}

        # Get all nodes for the sketch
        # Use OPTIONAL MATCH to avoid Neo4j warning when sketch_id property doesn't exist yet
        nodes_query = """
        OPTIONAL MATCH (n)
        WHERE n.sketch_id = $sketch_id AND n.deleted_at IS NULL
        WITH n
        WHERE n IS NOT NULL
        RETURN elementId(n) as id, labels(n) as labels, properties(n) as data
        LIMIT $limit
        """
        nodes_result = self._connection.query(
            nodes_query, {"sketch_id": sketch_id, "limit": limit}
        )

        if not nodes_result:
            return {"nodes": [], "edges": []}

        node_ids = [record["id"] for record in nodes_result]
        # Get all edges between these nodes
        rels_query = """
        UNWIND $node_ids AS nid
        MATCH (a)-[r]->(b)
                WHERE elementId(a) = nid
                    AND elementId(b) IN $node_ids
                    AND r.deleted_at IS NULL
        RETURN elementId(r) as id, type(r) as type, elementId(a) as source,
               elementId(b) as target, properties(r) as data
        """
        rels_result = self._connection.query(rels_query, {"node_ids": node_ids})
        return {"nodes": nodes_result, "edges": rels_result or []}

    def update_relationship(
        self, element_id: str, rel_obj: GraphDict, sketch_id: str
    ) -> Optional[Dict[str, Any]]:
        if not self._connection:
            return None

        new_label = rel_obj.pop("label", None)

        if new_label:
            # Neo4j relationship types are immutable, so we need to
            # delete the old relationship and create a new one with the new type.
            query = """
            MATCH (a)-[r]->(b)
            WHERE elementId(r) = $element_id AND r.sketch_id = $sketch_id AND r.deleted_at IS NULL
            WITH a, b, r, properties(r) AS old_props
            DELETE r
            CREATE (a)-[r2:$($new_label)]->(b)
            SET r2 = old_props
            SET r2 += $props, r2.sketch_id = $sketch_id
            SET r2.deleted_at = null
            RETURN
                elementId(r2) AS id,
                type(r2) AS type,
                properties(r2) AS data
            """
        else:
            query = """
            MATCH ()-[r]->()
            WHERE elementId(r) = $element_id AND r.sketch_id = $sketch_id AND r.deleted_at IS NULL
            SET r += $props, r.sketch_id = $sketch_id
            RETURN
                elementId(r) AS id,
                type(r) AS type,
                properties(r) AS data
            """

        params = {
            "element_id": element_id,
            "sketch_id": sketch_id,
            "new_label": new_label,
            "props": rel_obj,
        }

        result = self._connection.query(query, params)
        return result[0] if result else None

    def create_relationship_by_element_id(
        self,
        from_element_id: str,
        to_element_id: str,
        rel_label: str,
        sketch_id: str,
    ) -> Optional[Dict[str, Any]]:
        """
        Create a relationship between two nodes using their element IDs.

        Args:
            from_element_id: Source node element ID
            to_element_id: Target node element ID
            rel_label: Relationship type
            sketch_id: Investigation sketch ID

        Returns:
            Created relationship properties or None
        """
        if not self._connection:
            return None
        serialized_props = {}
        serialized_props["sketch_id"] = sketch_id

        props_str = ", ".join([f"{k}: ${k}" for k in serialized_props.keys()])
        rel_props = f"{{{props_str}}}"

        query = f"""
        MATCH (a) WHERE elementId(a) = $from_id AND a.sketch_id = $sketch_id AND a.deleted_at IS NULL
        MATCH (b) WHERE elementId(b) = $to_id AND b.sketch_id = $sketch_id AND b.deleted_at IS NULL
        MERGE (a)-[r:$($rel_label) {rel_props}]->(b)
        SET r.deleted_at = null
        RETURN properties(r) as rel
        """

        params = {
            "from_id": from_element_id,
            "to_id": to_element_id,
            "rel_label": rel_label,
            "sketch_id": sketch_id,
        }

        result = self._connection.query(query, params)
        return result[0]["rel"] if result else None

    def query(
        self, cypher: str, parameters: Dict[str, Any] = {}
    ) -> List[Dict[str, Any]]:
        """
        Execute a custom Cypher query.

        Args:
            cypher: Cypher query string
            parameters: Query parameters

        Returns:
            List of result records
        """
        if not self._connection:
            return []

        return self._connection.query(cypher, parameters)

    def update_nodes_positions(
        self, positions: List[Dict[str, Any]], sketch_id: str
    ) -> int:
        """
        Update positions (x, y) for multiple nodes in batch.

        Args:
            positions: List of dicts with keys 'nodeId', 'x', 'y'
            sketch_id: Investigation sketch ID (for safety)

        Returns:
            Number of nodes updated
        """
        if not self._connection or not positions:
            return 0

        query = """
        UNWIND $positions AS pos
        MATCH (n)
        WHERE elementId(n) = pos.nodeId AND n.sketch_id = $sketch_id AND n.deleted_at IS NULL
        SET n.x = pos.x, n.y = pos.y
        RETURN count(n) as updated_count
        """

        params = {"positions": positions, "sketch_id": sketch_id}

        result = self._connection.query(query, params)
        return result[0]["updated_count"] if result else 0

    def get_nodes_by_ids(
        self, node_ids: List[str], sketch_id: str
    ) -> List[Dict[str, Any]]:
        """
        Get nodes by their element IDs.

        Args:
            node_ids: List of Neo4j element IDs
            sketch_id: Investigation sketch ID (for safety)

        Returns:
            List of node properties dictionaries
        """
        if not self._connection or not node_ids:
            return []

        query = """
        UNWIND $node_ids AS node_id
        MATCH (n)
        WHERE elementId(n) = node_id AND n.sketch_id = $sketch_id AND n.deleted_at IS NULL
        RETURN properties(n) as data
        """

        result = self._connection.query(
            query, {"node_ids": node_ids, "sketch_id": sketch_id}
        )

        return result

    def _fill_merged_node(
        self, target_id: str, other_ids: List[str], sketch_id: str
    ) -> None:
        """Fill the empty properties of the kept node from the merged ones."""
        rows = self._connection.query(
            """
            UNWIND $ids AS id
            MATCH (n)
            WHERE elementId(n) = id AND n.sketch_id = $sketch_id AND n.deleted_at IS NULL
            RETURN properties(n) AS props
            """,
            {"ids": [target_id, *other_ids], "sketch_id": sketch_id},
        )
        if not rows:
            return
        kept = rows[0]["props"]
        fill: Dict[str, Any] = {}
        for row in rows[1:]:
            for key, value in row["props"].items():
                if key in ("sketch_id", "created_at", "deleted_at"):
                    continue
                if kept.get(key) in (None, "", []) and value not in (None, "", []):
                    fill.setdefault(key, value)
        self._connection.query(
            "MATCH (n) WHERE elementId(n) = $id SET n += $fill",
            {"id": target_id, "fill": fill},
        )

    def _move_relationships(
        self, target_id: str, other_ids: List[str], sketch_id: str
    ) -> None:
        """Copy the merged nodes' relationships to the kept node, keeping their type."""
        # A relationship already on the kept node wins over the copy.
        # Links between merged nodes are dropped.
        for match, copy in (
            ("(x)-[r]->(old)", "(x)-[copy:$(type) {sketch_id: $sketch_id}]->(new)"),
            ("(old)-[r]->(x)", "(new)-[copy:$(type) {sketch_id: $sketch_id}]->(x)"),
        ):
            self._connection.query(
                f"""
                MATCH (new) WHERE elementId(new) = $target_id
                UNWIND $other_ids AS old_id
                MATCH {match}
                WHERE elementId(old) = old_id AND old.sketch_id = $sketch_id
                    AND old.deleted_at IS NULL AND r.deleted_at IS NULL
                    AND x.deleted_at IS NULL AND elementId(x) <> $target_id
                    AND NOT elementId(x) IN $other_ids
                WITH new, x, type(r) AS type, properties(r) AS props
                MERGE {copy}
                ON CREATE SET copy = props
                WITH copy, props WHERE copy.deleted_at IS NOT NULL
                SET copy = props, copy.deleted_at = null
                """,
                {
                    "target_id": target_id,
                    "other_ids": other_ids,
                    "sketch_id": sketch_id,
                },
            )

    def merge_nodes(
        self,
        old_node_ids: List[str],
        new_node_data: Dict[str, Any],
        new_node_id: Optional[str],
        sketch_id: str,
    ) -> Optional[str]:
        """
        Merge multiple nodes into one, transferring all relationships.

        Args:
            old_node_ids: List of element IDs of nodes to merge
            new_node_data: Properties for the merged node
            new_node_id: Optional element ID if reusing an existing node
            sketch_id: Investigation sketch ID

        Returns:
            Element ID of the merged node
        """
        if not self._connection or not old_node_ids:
            return None

        node_type = new_node_data.get("type", "Node")
        properties = {}
        properties["sketch_id"] = sketch_id
        params: Dict[str, Any]

        is_reusing_node = new_node_id and new_node_id in old_node_ids

        if is_reusing_node:
            set_clause = ", ".join(f"n.{key} = ${key}" for key in properties.keys())
            create_query = f"""
            MATCH (n)
            WHERE elementId(n) = $nodeId AND n.sketch_id = $sketch_id AND n.deleted_at IS NULL
            SET {set_clause}
            RETURN elementId(n) as newElementId
            """
            params = {"nodeId": new_node_id, "sketch_id": sketch_id, **properties}
        else:
            properties["created_at"] = datetime.now(timezone.utc).isoformat()
            create_query = """
            CREATE (n:$($node_type))
            SET n = $properties
            RETURN elementId(n) as newElementId
            """
            params = {"node_type": node_type, "properties": properties}

        result = self._connection.query(create_query, params)
        if not result:
            return None

        new_node_element_id: str = result[0]["newElementId"]

        others = [nid for nid in old_node_ids if nid != new_node_element_id]
        self._fill_merged_node(new_node_element_id, others, sketch_id)
        self._move_relationships(new_node_element_id, others, sketch_id)

        nodes_to_delete = [nid for nid in old_node_ids if nid != new_node_element_id]
        if nodes_to_delete:
            delete_query = """
            UNWIND $nodeIds AS nodeId
            MATCH (old)
            WHERE elementId(old) = nodeId AND old.sketch_id = $sketch_id AND old.deleted_at IS NULL
            OPTIONAL MATCH (old)-[r]-()
            WHERE r.sketch_id = $sketch_id AND r.deleted_at IS NULL
            SET old.deleted_at = $deleted_at
            SET r.deleted_at = $deleted_at
            """
            self._connection.query(
                delete_query,
                {
                    "nodeIds": nodes_to_delete,
                    "sketch_id": sketch_id,
                    "deleted_at": datetime.now(timezone.utc).isoformat(),
                },
            )

        return new_node_element_id

    def get_neighbors(self, node_id: str, sketch_id: str) -> Dict[str, Any]:
        """
        Get a node and all its direct relationships and connected nodes
        within the same sketch.

        Returns:
            {
                "nodes": [ { "id", "data" } ],
                "edges": [ { "id", "source", "target", "type" } ]
            }
        """

        if not self._connection:
            return {"nodes": [], "edges": []}

        query = """
        MATCH (n)
                WHERE elementId(n) = $node_id AND n.sketch_id = $sketch_id AND n.deleted_at IS NULL

        OPTIONAL MATCH (n)-[r]-(other)
                WHERE other.sketch_id = $sketch_id
                    AND other <> n
                    AND other.deleted_at IS NULL
                    AND r.deleted_at IS NULL

        RETURN
            elementId(n)     AS center_id,
            properties(n)    AS center_data,

            elementId(r)     AS rel_id,
            type(r)          AS rel_label,

            elementId(other) AS other_id,
            properties(other) AS other_data,

            CASE
                WHEN r IS NULL THEN NULL
                WHEN startNode(r) = n THEN 'outgoing'
                ELSE 'incoming'
            END AS direction
        """

        result = self._connection.query(
            query,
            {"node_id": node_id, "sketch_id": sketch_id},
        )

        if not result:
            return {"nodes": [], "edges": []}

        first = result[0]
        center_node = {
            "id": first["center_id"],
            "data": first["center_data"],
        }

        nodes = {center_node["id"]: center_node}
        edges = {}

        for record in result:
            if not record["rel_id"]:
                continue

            other_id = record["other_id"]

            # nodes
            if other_id not in nodes:
                nodes[other_id] = {
                    "id": other_id,
                    "data": record["other_data"],
                }

            # edges
            if record["rel_id"] not in edges:
                if record["direction"] == "outgoing":
                    source, target = center_node["id"], other_id
                else:
                    source, target = other_id, center_node["id"]

                edges[record["rel_id"]] = {
                    "id": record["rel_id"],
                    "source": source,
                    "target": target,
                    "type": record["rel_label"],
                }

        return {
            "nodes": list(nodes.values()),
            "edges": list(edges.values()),
        }

    def count_nodes_by_sketch(self, sketch_id: str) -> int:
        """
        Count total number of nodes for a given sketch.

        Args:
            sketch_id: The sketch ID to count nodes for

        Returns:
            int: Total number of nodes
        """
        query = """
        OPTIONAL MATCH (n)
        WHERE n.sketch_id = $sketch_id AND n.deleted_at IS NULL AND n IS NOT NULL
        RETURN count(n) as total
        """

        with self._connection.get_driver().session() as session:
            result = session.run(query, sketch_id=sketch_id)
            record = result.single()
            return record["total"] if record else 0

    def count_edges_by_sketch(self, sketch_id: str) -> int:
        """
        Count total number of relationships/edges for a given sketch.

        Args:
            sketch_id: The sketch ID to count edges for

        Returns:
            int: Total number of relationships
        """
        query = """
        OPTIONAL MATCH (n)-[r]->(m)
                WHERE n.sketch_id = $sketch_id
                    AND m.sketch_id = $sketch_id
                    AND n.deleted_at IS NULL
                    AND m.deleted_at IS NULL
                    AND r.deleted_at IS NULL
        RETURN count(r) as total
        """

        with self._connection.get_driver().session() as session:
            result = session.run(query, sketch_id=sketch_id)
            record = result.single()
            return record["total"] if record else 0

    def __enter__(self) -> "Neo4jGraphRepository":
        """Context manager entry."""
        return self

    def __exit__(self, exc_type: Any, exc_val: Any, exc_tb: Any) -> None:
        """Context manager exit - auto-flush batch."""
        if exc_type is None:
            self.flush_batch()
        else:
            self.clear_batch()
