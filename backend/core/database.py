import json
import os
import sqlite3
from pathlib import Path
from typing import Any, Dict, List, Optional


def resolveDatabasePath() -> Path:
    customPath = os.environ.get("ASTRA_DB_PATH")
    if customPath:
        path = Path(customPath)
    else:
        path = Path(__file__).resolve().parent.parent / "data" / "astraKundali.db"
    path.parent.mkdir(parents=True, exist_ok=True)
    return path


class DatabaseManager:
    """Manages SQLite persistence for generated Vedic Kundali records."""

    def __init__(self, dbPath: Optional[Path] = None) -> None:
        self.dbPath = dbPath or resolveDatabasePath()
        self.initializeSchema()

    def connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(str(self.dbPath))
        conn.row_factory = sqlite3.Row
        return conn

    def initializeSchema(self) -> None:
        with self.connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS kundaliRecords (
                    id TEXT PRIMARY KEY,
                    userId TEXT NOT NULL,
                    fullName TEXT NOT NULL,
                    birthDate TEXT NOT NULL,
                    birthTime TEXT NOT NULL,
                    city TEXT NOT NULL,
                    country TEXT NOT NULL,
                    latitude REAL NOT NULL,
                    longitude REAL NOT NULL,
                    timezoneName TEXT NOT NULL,
                    utcTimestamp TEXT NOT NULL,
                    ayanamsa TEXT NOT NULL,
                    houseSystem TEXT NOT NULL,
                    nodeType TEXT NOT NULL,
                    chartStyle TEXT NOT NULL,
                    language TEXT NOT NULL,
                    engineVersion TEXT NOT NULL,
                    payloadJson TEXT NOT NULL,
                    createdAt TEXT NOT NULL,
                    updatedAt TEXT NOT NULL
                )
                """
            )
            conn.execute(
                "CREATE INDEX IF NOT EXISTS idxKundaliUser ON kundaliRecords (userId, createdAt DESC)"
            )
            conn.commit()

    def saveRecord(self, record: Dict[str, Any]) -> None:
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO kundaliRecords (
                    id, userId, fullName, birthDate, birthTime, city, country,
                    latitude, longitude, timezoneName, utcTimestamp, ayanamsa,
                    houseSystem, nodeType, chartStyle, language, engineVersion,
                    payloadJson, createdAt, updatedAt
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    fullName = excluded.fullName,
                    birthDate = excluded.birthDate,
                    birthTime = excluded.birthTime,
                    city = excluded.city,
                    country = excluded.country,
                    latitude = excluded.latitude,
                    longitude = excluded.longitude,
                    timezoneName = excluded.timezoneName,
                    utcTimestamp = excluded.utcTimestamp,
                    ayanamsa = excluded.ayanamsa,
                    houseSystem = excluded.houseSystem,
                    nodeType = excluded.nodeType,
                    chartStyle = excluded.chartStyle,
                    language = excluded.language,
                    engineVersion = excluded.engineVersion,
                    payloadJson = excluded.payloadJson,
                    updatedAt = excluded.updatedAt
                """,
                (
                    record["id"],
                    record["userId"],
                    record["fullName"],
                    record["birthDate"],
                    record["birthTime"],
                    record["city"],
                    record["country"],
                    record["latitude"],
                    record["longitude"],
                    record["timezoneName"],
                    record["utcTimestamp"],
                    record["ayanamsa"],
                    record["houseSystem"],
                    record["nodeType"],
                    record["chartStyle"],
                    record["language"],
                    record["engineVersion"],
                    json.dumps(record["payload"]),
                    record["createdAt"],
                    record["updatedAt"],
                ),
            )
            conn.commit()

    def getRecord(self, kundaliId: str) -> Optional[Dict[str, Any]]:
        with self.connect() as conn:
            row = conn.execute(
                "SELECT * FROM kundaliRecords WHERE id = ?", (kundaliId,)
            ).fetchone()
            if not row:
                return None
            return json.loads(row["payloadJson"])

    def listRecords(self, userId: Optional[str] = None, limit: int = 25) -> List[Dict[str, Any]]:
        with self.connect() as conn:
            if userId:
                rows = conn.execute(
                    """
                    SELECT id, userId, fullName, birthDate, birthTime, city, country,
                           ayanamsa, houseSystem, createdAt, updatedAt
                    FROM kundaliRecords
                    WHERE userId = ?
                    ORDER BY createdAt DESC
                    LIMIT ?
                    """,
                    (userId, limit),
                ).fetchall()
            else:
                rows = conn.execute(
                    """
                    SELECT id, userId, fullName, birthDate, birthTime, city, country,
                           ayanamsa, houseSystem, createdAt, updatedAt
                    FROM kundaliRecords
                    ORDER BY createdAt DESC
                    LIMIT ?
                    """,
                    (limit,),
                ).fetchall()
            return [dict(r) for r in rows]

    def deleteRecord(self, kundaliId: str) -> bool:
        with self.connect() as conn:
            cur = conn.execute("DELETE FROM kundaliRecords WHERE id = ?", (kundaliId,))
            conn.commit()
            return cur.rowcount > 0
