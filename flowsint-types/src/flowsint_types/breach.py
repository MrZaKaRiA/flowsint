from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Breach(FlowsintType):
    """Represents a data breach incident with affected accounts and details."""

    name: str = Field(
        ...,
        description="The name of the breach or service",
        title="Breach Name",
        json_schema_extra={"primary": True},
    )
    title: Optional[str] = Field(
        None, description="Title of the breach", title="Breach Title"
    )
    domain: Optional[str] = Field(
        None, description="Domain of the breached service", title="Domain"
    )
    breachdate: Optional[str] = Field(
        None, description="Date of the breach", title="Breach Date"
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        # Use title if available, otherwise name
        if self.title:
            self.nodeLabel = self.title
        else:
            self.nodeLabel = self.name
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a breach from a raw string."""
        return cls(name=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Breach cannot be reliably detected from a single line of text."""
        return False
