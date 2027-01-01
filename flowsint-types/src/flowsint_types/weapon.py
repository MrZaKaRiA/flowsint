from typing import Literal, Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Weapon(FlowsintType):
    """Represents a weapon with detailed specifications and forensic information."""

    name: str = Field(
        ...,
        description="Weapon name or identifier",
        title="Name",
        json_schema_extra={"primary": True},
    )
    type: Optional[
        Literal[
            "firearm",
            "melee",
            "explosive",
            "bladed",
            "blunt",
            "chemical",
            "biological",
            "radiological",
            "nuclear",
            "other",
        ]
    ] = Field(
        None,
        description="Weapon category (handgun, rifle, shotgun, knife, etc.)",
        title="Category",
    )

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        parts = [self.name]
        if self.type:
            parts.append(f"({self.type})")
        self.nodeLabel = " ".join(parts)
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a weapon from a raw string."""
        return cls(name=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Weapon cannot be reliably detected from a single line of text."""
        return False
