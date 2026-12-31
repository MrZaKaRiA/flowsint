from typing import Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Alias(FlowsintType):
    """Represents an alias or alternative name used by an entity."""

    alias: str = Field(
        ...,
        description="Alias or alternative name",
        title="Alias",
        json_schema_extra={"primary": True},
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        self.nodeLabel = self.alias
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse an alias from a raw string."""
        return cls(alias=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Alias cannot be reliably detected from a single line of text."""
        return False
