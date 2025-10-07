import React, { useState } from "react";
import { rentalsAPI } from "../../utils/api";
import "./Hire.css";

const initialState = {
  title: "",
  category: "Tractor",
  description: "",
  pricePerDay: "",
  location: "",
  availabilityStart: "",
  availabilityEnd: "",
  specs: {},
  images: [],
};

const categories = [
  "Tractor",
  "Rotavator",
  "Harvester",
  "Sprayer",
  "Seed Drill",
  "Trailer",
];

// Dynamic specification schema by category
const SPEC_FIELDS = {
  Tractor: [
    { name: "brand", label: "Brand", type: "text" },
    { name: "model", label: "Model", type: "text" },
    { name: "year", label: "Year", type: "number", min: 1990, max: 2099 },
    { name: "powerHp", label: "Power (HP)", type: "number", min: 0 },
    { name: "fuelType", label: "Fuel Type", type: "select", options: ["Diesel", "Petrol", "Electric"] },
    { name: "attachments", label: "Attachments Included", type: "text", placeholder: "e.g., Rotavator, Trolley" },
  ],
  Rotavator: [
    { name: "brand", label: "Brand", type: "text" },
    { name: "model", label: "Model", type: "text" },
    { name: "workingWidth", label: "Working Width (ft)", type: "number", min: 0 },
    { name: "blades", label: "Blades (count)", type: "number", min: 0 },
    { name: "powerReqHp", label: "Power Required (HP)", type: "number", min: 0 },
  ],
  Harvester: [
    { name: "brand", label: "Brand", type: "text" },
    { name: "model", label: "Model", type: "text" },
    { name: "cropType", label: "Crop Type", type: "text", placeholder: "e.g., Wheat, Paddy" },
    { name: "cuttingWidth", label: "Cutting Width (ft)", type: "number", min: 0 },
  ],
  Sprayer: [
    { name: "capacityL", label: "Capacity (L)", type: "number", min: 0 },
    { name: "pumpType", label: "Pump Type", type: "text", placeholder: "e.g., Diaphragm" },
    { name: "powerSource", label: "Power Source", type: "select", options: ["Manual", "Battery", "PTO"] },
  ],
  "Seed Drill": [
    { name: "rows", label: "Rows", type: "number", min: 1 },
    { name: "rowSpacingCm", label: "Row Spacing (cm)", type: "number", min: 0 },
    { name: "powerReqHp", label: "Power Required (HP)", type: "number", min: 0 },
  ],
  Trailer: [
    { name: "capacityTons", label: "Capacity (tons)", type: "number", min: 0 },
    { name: "axle", label: "Axle", type: "select", options: ["Single", "Double", "Triple"] },
    { name: "tipping", label: "Tipping", type: "select", options: ["None", "Single", "Three-way"] },
  ],
};

const Hire = () => {
  const [form, setForm] = useState(initialState);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    // Reset specs when category changes to match new schema
    if (name === "category") {
      setForm({ ...form, category: value, specs: {} });
      return;
    }
    setForm({ ...form, [name]: value });
  };

  const handleSpecsChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, specs: { ...form.specs, [name]: value } });
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files || []);
    setForm({ ...form, images: files });
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
  };

  const resetForm = () => {
    setForm(initialState);
    setPreviews([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    // Basic form validation
    if (!form.title.trim()) {
      alert("Please enter equipment title");
      setSubmitting(false);
      return;
    }

    if (!form.pricePerDay || parseFloat(form.pricePerDay) <= 0) {
      alert("Please enter a valid price per day");
      setSubmitting(false);
      return;
    }

    if (!form.location.trim()) {
      alert("Please enter location");
      setSubmitting(false);
      return;
    }

    if (!form.availabilityStart || !form.availabilityEnd) {
      alert("Please select availability dates");
      setSubmitting(false);
      return;
    }

    try {
      // Check if user is logged in
      const token = localStorage.getItem('access_token');
      
      // Try to submit to Django database first
      let databaseSuccess = false;
      if (token) {
        try {
          // Create FormData for file upload
          const formData = new FormData();
          formData.append('name', form.title);
          formData.append('description', form.description);
          formData.append('category', form.category);
          formData.append('location', form.location);
          formData.append('daily_price', parseFloat(form.pricePerDay));
          formData.append('stock', parseInt(form.quantity) || 1);
          formData.append('availability_start', form.availabilityStart);
          formData.append('availability_end', form.availabilityEnd);
          formData.append('is_active', 'true');
          
          // Add image file if available
          if (form.images && form.images.length > 0) {
            formData.append('image', form.images[0]);
          }

          console.log('Submitting equipment data with FormData');

          const response = await fetch('http://localhost:8000/api/rentals/equipment/', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
            },
            body: formData
          });
          
          if (response && response.ok) {
            const responseData = await response.json();
            console.log('Equipment created in database:', responseData);
            
            // Also save to localStorage for immediate local display
            const existing = JSON.parse(localStorage.getItem("my_listings") || "[]");
            const newItem = {
              ...form,
              id: responseData.id || Date.now(),
              createdAt: new Date().toISOString(),
              preview: previews[0] || null,
              database_id: responseData.id,
              synced: true
            };
            localStorage.setItem("my_listings", JSON.stringify([newItem, ...existing]));
            
            alert("Equipment listed successfully in database! It will appear on the rent page immediately.");
            resetForm();
            databaseSuccess = true;
          } else if (response) {
            const errorData = await response.json().catch(() => ({}));
            console.error('Server error response:', errorData);
            
            if (response.status === 401) {
              alert("Authentication failed. Saving locally - please login and try again later.");
            } else if (response.status === 400) {
              alert("Data validation error: " + (errorData.detail || 'Invalid data format'));
            } else {
              console.log("Server error, falling back to local storage");
            }
          }
        } catch (networkError) {
          console.log("Network error, falling back to local storage:", networkError);
        }
      } else {
        alert("Please login to save equipment to the database. For now, it will be saved locally.");
      }

      // Fallback: Save to localStorage if database upload failed
      if (!databaseSuccess) {
        const existing = JSON.parse(localStorage.getItem("my_listings") || "[]");
        const newItem = {
          ...form,
          id: Date.now(),
          createdAt: new Date().toISOString(),
          preview: previews[0] || null,
          synced: false, // Mark as not synced to database
          pendingUpload: true
        };
        localStorage.setItem("my_listings", JSON.stringify([newItem, ...existing]));
        
        const message = token 
          ? "Equipment saved locally. It will be uploaded to the database when the server is available."
          : "Equipment saved locally. Please login and resubmit to save to the database.";
        alert(message);
        resetForm();
      }

    } catch (error) {
      console.error('Unexpected error:', error);
      alert("An unexpected error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="hire-container">
      <div className="hire-header">
        <h1>List Your Equipment</h1>
        <p>Earn by renting out your farm equipment. Fill the details below.</p>
      </div>

      <form className="hire-form" onSubmit={handleSubmit}>
        <section className="card">
          <h2 className="card-title">Basic Details</h2>
          <div className="grid two">
            <div className="field">
              <label>Title</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="e.g., John Deere 5050D" required />
            </div>
            <div className="field">
              <label>Category</label>
              <select name="category" value={form.category} onChange={handleChange}>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="field">
            <label>Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Condition, usage, included attachments, etc." rows={4} />
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">Pricing & Availability</h2>
          <div className="grid three">
            <div className="field">
              <label>Price per day (₹)</label>
              <input name="pricePerDay" type="number" min="0" value={form.pricePerDay} onChange={handleChange} placeholder="e.g., 1500" required />
            </div>
            <div className="field">
              <label>Available from</label>
              <input name="availabilityStart" type="date" value={form.availabilityStart} onChange={handleChange} required />
            </div>
            <div className="field">
              <label>Available until</label>
              <input name="availabilityEnd" type="date" value={form.availabilityEnd} onChange={handleChange} required />
            </div>
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">Location</h2>
          <div className="grid two">
            <div className="field">
              <label>Location</label>
              <input name="location" value={form.location} onChange={handleChange} placeholder="Village / City, District" required />
            </div>
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">Specifications</h2>
          <div className={`grid ${SPEC_FIELDS[form.category]?.length > 6 ? "four" : SPEC_FIELDS[form.category]?.length > 3 ? "three" : "two"}`}>
            {SPEC_FIELDS[form.category]?.map((f) => (
              <div key={f.name} className="field">
                <label>{f.label}</label>
                {f.type === "select" ? (
                  <select name={f.name} value={form.specs[f.name] || (f.options?.[0] || "")} onChange={handleSpecsChange}>
                    {f.options?.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    name={f.name}
                    type={f.type || "text"}
                    value={form.specs[f.name] || ""}
                    onChange={handleSpecsChange}
                    placeholder={f.placeholder || ""}
                    min={f.min}
                    max={f.max}
                  />
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">Photos</h2>
          <div className="field">
            <label>Upload images (up to 6)</label>
            <input type="file" accept="image/*" multiple onChange={handleImages} />
          </div>
          {previews.length > 0 && (
            <div className="preview-grid">
              {previews.slice(0, 6).map((src, idx) => (
                <div key={idx} className="preview-item">
                  <img src={src} alt={`preview-${idx}`} />
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="actions">
          <button type="button" className="btn secondary" onClick={resetForm} disabled={submitting}>Reset</button>
          <button type="submit" className="btn primary" disabled={submitting}>{submitting ? "Saving..." : "Post Equipment"}</button>
        </div>
      </form>
    </div>
  );
};

export default Hire;


