from typing import Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Document(FlowsintType):
    """Represents a document with metadata, security, and content information."""

    title: str = Field(
        ...,
        description="Document title",
        title="Title",
        json_schema_extra={"primary": True},
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        self.nodeLabel = self.title
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a document from a raw string."""
        return cls(title=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Document cannot be reliably detected from a single line of text."""
        return False
