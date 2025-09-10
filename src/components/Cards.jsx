import React, { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { firestore, auth } from "../server/firebaseConfig";

function Cards({ customer }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(customer.name);

  const handleRename = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        alert("You must be logged in to update.");
        return;
      }

      if (!customer.id || customer.id.startsWith("empty-")) {
        alert("Cannot rename placeholder slot.");
        return;
      }

      const customerRef = doc(
        firestore,
        "SMART-METER",
        user.uid,
        "customers",
        customer.id
      );

      await updateDoc(customerRef, { name });

      alert("✅ Customer name updated!");
      setEditing(false);
    } catch (err) {
      console.error("Error updating customer:", err);
      alert("❌ Failed to update customer name.");
    }
  };

  return (
    <div className="card">
      <div className="row">
        {!editing ? (
          <h4>{customer.name || "—"}</h4>
        ) : (
          <input value={name} onChange={(e) => setName(e.target.value)} />
        )}
        <div className="toolbar">
          {!editing ? (
            customer.name && (
              <button className="btn" onClick={() => setEditing(true)}>
                Edit
              </button>
            )
          ) : (
            <>
              <button className="btn primary" onClick={handleRename}>
                Save
              </button>
              <button
                className="btn"
                onClick={() => {
                  setName(customer.name);
                  setEditing(false);
                }}
              >
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
      <div className="row">
        <span>Electric</span>
        <strong>{customer.electric || "—"} kWh</strong>
      </div>
      <div className="row">
        <span>Water</span>
        <strong>{customer.water || "—"} m³</strong>
      </div>
    </div>
  );
}

export default Cards;
