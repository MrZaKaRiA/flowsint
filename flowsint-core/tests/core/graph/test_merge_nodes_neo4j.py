"""merge_nodes against a real Neo4j: Cypher errors are invisible to mocks.

Skipped unless NEO4J_TEST_URI and NEO4J_TEST_PASSWORD are set.
"""

import os
import uuid

import pytest
from neo4j import GraphDatabase

from flowsint_core.core.graph import Neo4jGraphRepository

URI = os.getenv("NEO4J_TEST_URI")
pytestmark = pytest.mark.skipif(not URI, reason="NEO4J_TEST_URI not set")


class Connection:
    def __init__(self):
        auth = (
            os.getenv("NEO4J_TEST_USERNAME", "neo4j"),
            os.environ["NEO4J_TEST_PASSWORD"],
        )
        self.driver = GraphDatabase.driver(URI, auth=auth)

    def query(self, query, parameters=None):
        with self.driver.session() as session:
            return session.run(query, parameters or {}).data()


@pytest.fixture
def graph():
    db = Connection()
    sketch = f"test-{uuid.uuid4()}"
    yield db, sketch
    db.query("MATCH (n {sketch_id: $s}) DETACH DELETE n", {"s": sketch})
    db.driver.close()


def node(db, sketch, name, **props):
    return db.query(
        "CREATE (n:Organization {sketch_id: $s, nodeLabel: $name}) SET n += $p "
        "RETURN elementId(n) AS id",
        {"s": sketch, "name": name, "p": props},
    )[0]["id"]


def link(db, sketch, source, rel_type, target):
    db.query(
        "MATCH (a), (b) WHERE elementId(a) = $a AND elementId(b) = $b "
        "CREATE (a)-[:$($t) {sketch_id: $s, note: $t}]->(b)",
        {"a": source, "b": target, "t": rel_type, "s": sketch},
    )


def links(db, sketch):
    rows = db.query(
        "MATCH (a {sketch_id: $s})-[r]->(b) WHERE r.deleted_at IS NULL "
        "AND a.deleted_at IS NULL AND b.deleted_at IS NULL "
        "RETURN a.nodeLabel AS a, type(r) AS t, b.nodeLabel AS b, r.note AS note",
        {"s": sketch},
    )
    return sorted((r["a"], r["t"], r["b"], r["note"]) for r in rows)


@pytest.mark.parametrize("reuse", [True, False])
def test_merge_keeps_properties_and_relationship_types(graph, reuse):
    db, sketch = graph
    a = node(
        db, sketch, "A", **{"nodeProperties.city": "Paris", "nodeProperties.vat": ""}
    )
    b = node(
        db,
        sketch,
        "B",
        **{
            "nodeProperties.city": "Lyon",
            "nodeProperties.vat": "FR1",
            "nodeProperties.siren": "123",
        },
    )
    boss, site = node(db, sketch, "boss"), node(db, sketch, "site")
    link(db, sketch, boss, "KNOWS", a)
    link(db, sketch, boss, "KNOWS", b)  # duplicate once merged
    link(db, sketch, b, "OWNS", site)
    link(db, sketch, a, "SAME_AS", b)  # internal to the merge: dropped

    merged = Neo4jGraphRepository(Connection()).merge_nodes(
        [a, b], {"type": "Organization"}, a if reuse else None, sketch
    )

    alive = db.query(
        "MATCH (n:Organization {sketch_id: $s}) WHERE n.deleted_at IS NULL "
        "AND NOT n.nodeLabel IN ['boss', 'site'] RETURN elementId(n) AS id, properties(n) AS p",
        {"s": sketch},
    )
    assert [row["id"] for row in alive] == [merged]
    assert (merged == a) is reuse
    props = alive[0]["p"]
    # the first (priority) node wins, the others only fill its gaps
    assert props["nodeProperties.city"] == "Paris"
    assert props["nodeProperties.vat"] == "FR1"
    assert props["nodeProperties.siren"] == "123"
    assert links(db, sketch) == [
        ("A", "OWNS", "site", "OWNS"),
        ("boss", "KNOWS", "A", "KNOWS"),
    ]
