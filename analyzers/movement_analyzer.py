"""
HUMANSENSE AI — Abstract Movement Analyzer Interface
Defines the contract for movement classification (STATIONARY, NORMAL, ACTIVE, RAPID).
"""

from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional

class MovementAnalyzer(ABC):
    @abstractmethod
    def analyze_frame(self, frame: Any, timestamp: float, camera_id: str) -> Dict[str, Any]:
        """
        Processes video frame and returns detected tracks, movement classifications, and alerts.
        """
        pass

    @abstractmethod
    def get_status(self) -> Dict[str, Any]:
        """
        Returns model state, inference mode, and performance metrics.
        """
        pass
