import React, { useState } from "react";
import Cards from "./Cards";
import ExportData from "./ExportData";
import {
  exportFloorAsExcel,
  exportFloorAsCSV,
  exportFloorAsPDF,
} from "../utils/exporters";

const Body = () => {
  const [floor, setFloor] = useState("first");
  const [page, setPage] = useState(1);
  const [totals, setTotals] = useState({ electric: 0, water: 0 });
  const [date, setDate] = useState(new Date());

  const nextDay = () => setDate(new Date(date.setDate(date.getDate() + 1)));
  const prevDay = () => setDate(new Date(date.setDate(date.getDate() - 1)));

  // Generate 60 demo customers
  const allCustomers = Array.from({ length: 120 }, (_, i) => {
    const roomNumber = i + 1;
    const floorName =
      roomNumber <= 30
        ? "first" // Rooms 1–30 → Floor 1
        : roomNumber <= 60
        ? "second" // Rooms 31–60 → Floor 2
        : roomNumber <= 90
        ? "third" // Rooms 61–90 → Floor 3
        : roomNumber <= 120
        ? "fourth" // Rooms 91–120 → Floor 4
        : "unknown"; // Any room above 120 → Unknown
    return {
      id: `room-${roomNumber}`,
      name: `Room ${roomNumber}`,
      floor: floorName,
      electric: Math.floor(Math.random() * 200), // demo kWh
      water: (Math.random() * 10).toFixed(2), // demo m³
    };
  });

  // Filter by selected floor
  const customers = allCustomers.filter((c) => {
    if (floor === "first") return c.floor === "first";
    if (floor === "second") return c.floor === "second";
    if (floor === "third") return c.floor === "third";
    if (floor === "fourth") return c.floor === "fourth";
    return false;
  });

  const pageCustomers = customers.slice((page - 1) * 15, page * 15);

  // Always display 15 cards
  const displayCustomers = [...pageCustomers];
  while (displayCustomers.length < 15) {
    displayCustomers.push({
      id: `empty-${displayCustomers.length}`,
      name: "",
      electric: "",
      water: "",
    });
  }

  const handleFloorChange = (e) => {
    setFloor(e.target.value);
    setPage(1); // reset page on floor change
  };

  // Optionally compute totals
  const floorTotals = customers.reduce(
    (acc, c) => {
      acc.electric += Number(c.electric);
      acc.water += Number(c.water);
      return acc;
    },
    { electric: 0, water: 0 }
  );

  return (
    <main className="body">
      <div className="body-top">
        <div className="top-left">
          <select value={floor} onChange={handleFloorChange}>
            <option value="first">Floor 1</option>
            <option value="second">Floor 2</option>
            <option value="third">Floor 3</option>
            <option value="fourth">Floor 4</option>
          </select>
        </div>
        <div className="top-center">
          <div className="electric">
            <h3>Total Electric: {floorTotals.electric} kWh</h3>
          </div>
          <div className="water">
            <h3>Total Water: {floorTotals.water} m³</h3>
          </div>
        </div>
        <div className="top-right">
          <div className="date-control">
            <button onClick={prevDay}>◀</button>
            <span>{date.toLocaleDateString("en-GB")}</span>
            <button onClick={nextDay}>▶</button>
          </div>
        </div>
      </div>

      <div className="card-grid" style={{ marginTop: 12 }}>
        {displayCustomers.map((c) => (
          <Cards key={c.id} customer={c} />
        ))}
      </div>

      <div className="body-bottom">
        <div className="bottom-left">
          <ExportData
            onExportExcel={() =>
              exportFloorAsExcel({ floor, customers: pageCustomers })
            }
            onExportCSV={() =>
              exportFloorAsCSV({ floor, customers: pageCustomers })
            }
            onExportPDF={() =>
              exportFloorAsPDF({ floor, customers: pageCustomers })
            }
          />
        </div>
        <div className="bottom-right">
          <button onClick={() => setPage(page - 1)} disabled={page === 1}>
            Prev Page
          </button>
          <span>Page {page}</span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page * 15 >= customers.length}
          >
            Next Page
          </button>
        </div>
      </div>
    </main>
  );
};

export default Body;
