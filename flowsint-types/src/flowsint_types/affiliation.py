from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Affiliation(FlowsintType):
    """Represents an organizational affiliation or employment relationship."""

    organization: str = Field(
        ...,
        description="Organization or group name",
        title="Organization",
        json_schema_extra={"primary": True},
    )
    role: Optional[str] = Field(
        None, description="Role or position within organization", title="Role"
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        if self.role:
            self.nodeLabel = f"{self.role} at {self.organization}"
        else:
            self.nodeLabel = self.organization
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse an affiliation from a raw string."""
        return cls(organization=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Affiliation cannot be reliably detected from a single line of text."""
        return False
