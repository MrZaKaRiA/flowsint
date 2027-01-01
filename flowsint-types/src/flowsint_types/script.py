from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Script(FlowsintType):
    """Represents a script or code file with analysis and security information."""

    script_id: str = Field(
        ...,
        description="Unique script identifier",
        title="Script ID",
        json_schema_extra={"primary": True},
    )
    name: Optional[str] = Field(None, description="Script name", title="Name")

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        if self.name:
            self.nodeLabel = self.name
        else:
            self.nodeLabel = self.script_id
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a script from a raw string."""
        return cls(script_id=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Script cannot be reliably detected from a single line of text."""
        return False
