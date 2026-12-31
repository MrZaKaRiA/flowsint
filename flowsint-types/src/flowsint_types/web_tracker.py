from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class WebTracker(FlowsintType):
    """Represents a web tracking technology with privacy and compliance information."""

    tracker_id: str = Field(
        ...,
        description="Unique tracker identifier",
        title="Tracker ID",
        json_schema_extra={"primary": True},
    )
    name: Optional[str] = Field(None, description="Tracker name", title="Name")

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        if self.name:
            self.nodeLabel = f"{self.name}-{self.tracker_id}"
        else:
            self.nodeLabel = self.tracker_id
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a web tracker from a raw string."""
        return cls(tracker_id=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """WebTracker cannot be reliably detected from a single line of text."""
        return False
