from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class ReputationScore(FlowsintType):
    """Represents a reputation score for an entity with historical data and trends."""

    entity_id: str = Field(
        ...,
        description="Entity identifier",
        title="Entity ID",
        json_schema_extra={"primary": True},
    )
    score: Optional[float] = Field(
        None, description="Reputation score (0-100)", title="Score"
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        parts = [self.entity_id]
        if self.score is not None:
            parts.append(f"Score: {self.score}")
        self.nodeLabel = " - ".join(parts)
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a reputation score from a raw string."""
        return cls(entity_id=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """ReputationScore cannot be reliably detected from a single line of text."""
        return False
