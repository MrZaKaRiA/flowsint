from typing import Any, Iterator, Optional, Self

from pydantic import BaseModel, ConfigDict, Field


class FlowsintType(BaseModel):
    """Base class for all Flowsint entity types with nodeLabel support.
    nodeLabel is optional but computed at definition time.

    All classes that inherit from FlowsintType must be decorated with @flowsint_type
    to be registered in the global TYPE_REGISTRY and accessed by their class name.

    Usage:
        from flowsint_types.registry import flowsint_type

        @flowsint_type
        class Domain(FlowsintType):
            domain: str
    """

    nodeLabel: Optional[str] = Field(
        None,
        description="UI-readable label for this entity, the one used on the graph.",
        title="Label",
    )

    # Allow extra keys to support additional properties from the user
    model_config = ConfigDict(extra="allow")

    @classmethod
    def parse_many(cls, field: str, values: Any) -> Iterator[Self]:
        """Build one entity per raw value of a free property, skipping invalid ones."""
        for value in values or []:
            try:
                yield value if isinstance(value, cls) else cls(**{field: value})
            except ValueError:
                continue
