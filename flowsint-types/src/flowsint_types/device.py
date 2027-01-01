from typing import Optional, Self

from pydantic import Field, model_validator

from .flowsint_base import FlowsintType
from .registry import flowsint_type


@flowsint_type
class Device(FlowsintType):
    """Represents a device with hardware, software, and network information."""

    device_id: str = Field(
        ...,
        description="Unique device identifier",
        title="Device ID",
        json_schema_extra={"primary": True},
    )
    type: Optional[str] = Field(
        None,
        description="Type of device (mobile, desktop, server, etc.)",
        title="Device Type",
    )
    manufacturer: Optional[str] = Field(
        None, description="Device manufacturer", title="Manufacturer"
    )
    model: Optional[str] = Field(None, description="Device model", title="Model")

    @model_validator(mode="after")
    def compute_label(self) -> Self:
        parts = []
        if self.manufacturer:
            parts.append(self.manufacturer)
        if self.model:
            parts.append(self.model)
        if not parts:
            parts.append(self.device_id)
        self.nodeLabel = " ".join(parts)
        return self

    @classmethod
    def from_string(cls, line: str) -> Self:
        """Parse a device from a raw string."""
        return cls(device_id=line.strip())

    @classmethod
    def detect(cls, line: str) -> bool:
        """Device cannot be reliably detected from a single line of text."""
        return False
