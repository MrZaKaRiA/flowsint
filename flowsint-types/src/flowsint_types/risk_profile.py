from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class RiskProfile(FlowsintType):
    """Represents a comprehensive risk assessment profile for an entity."""

    entity_id: str = Field(
        ...,
        description="Entity identifier",
        title="Entity ID",
        json_schema_extra={"primary": True},
    )
    entity_type: Optional[str] = Field(
        None, description="Type of entity", title="Entity Type"
    )
    risk_level: Optional[str] = Field(
        None, description="Risk level (low, medium, high, critical)", title="Risk Level"
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        parts = [self.entity_id]
        if self.risk_level:
            parts.append(f"Risk: {self.risk_level}")
        self.nodeLabel = " - ".join(parts)
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a risk profile from a raw string."""
        return cls(entity_id=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """RiskProfile cannot be reliably detected from a single line of text."""
        return False
