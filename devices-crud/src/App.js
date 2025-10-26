import React, { useEffect, useState } from "react";
import { getDevices, addDevice, updateDevice, deleteDevice } from "./api"; // Assuming 'api' is correctly defined

function App() {
  const [devices, setDevices] = useState([]);
  const [form, setForm] = useState({
    name: "",
    serialNumber: "",
    notes: "",
    status: "not started",
    components: [],
  });
  const [editingId, setEditingId] = useState(null);

  const fetchDevices = async () => {
    try {
      const res = await getDevices();
      setDevices(res.data);
    } catch (err) {
      console.error("Error fetching devices:", err);
      // Optional: Add user feedback for error
    }
  };

  useEffect(() => {
    fetchDevices();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleComponentChange = (index, field, value) => {
    const updatedComponents = [...form.components];
    updatedComponents[index][field] = value;
    setForm({ ...form, components: updatedComponents });
  };

  const addComponentField = () => {
    setForm({
      ...form,
      components: [...form.components, { name: "", state: "not started" }],
    });
  };

  const removeComponentField = (index) => {
    setForm({
      ...form,
      components: form.components.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDevice(editingId, form);
        setEditingId(null);
      } else {
        await addDevice(form);
      }
      setForm({ name: "", serialNumber: "", notes: "", status: "not started", components: [] });
      fetchDevices();
    } catch (err) {
      console.error("Error submitting form:", err);
      // Optional: Add user feedback for error
    }
  };

  const handleEdit = (device) => {
    setForm({
      name: device.name,
      serialNumber: device.serialNumber,
      notes: device.notes,
      status: device.status,
      components: device.components || [],
    });
    setEditingId(device._id);
    window.scrollTo({ top: 0, behavior: "smooth" }); // Scroll to form on edit
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this device?")) {
      try {
        await deleteDevice(id);
        fetchDevices();
      } catch (err) {
        console.error("Error deleting device:", err);
        // Optional: Add user feedback for error
      }
    }
  };

  // Helper function to get status badge styling
  const getStatusBadge = (status) => {
    switch (status) {
      case "finished":
        return "bg-green-100 text-green-800";
      case "in progress":
        return "bg-yellow-100 text-yellow-800";
      case "not started":
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="container mx-auto max-w-6xl">
        <h1 className="text-4xl font-extrabold mb-8 text-center text-gray-800 tracking-tight">
          ⚙️ Device Manager
        </h1>

        {/* Device Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white p-6 sm:p-8 rounded-xl shadow-lg mb-10 max-w-2xl mx-auto border border-gray-100"
        >
          <h2 className="text-2xl font-bold mb-6 text-gray-700 border-b pb-3">
            {editingId ? "Edit Device" : "Add New Device"}
          </h2>
          <div className="space-y-4">
            <input
              className="border border-gray-300 p-3 w-full rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
              name="name"
              placeholder="Device Name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <input
              className="border border-gray-300 p-3 w-full rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
              type="text" // Changed to text to handle large serial numbers
              inputMode="numeric" // Suggest numeric keyboard on mobile
              pattern="[0-9]*" // Ensure only numbers are valid if type="text" is used
              name="serialNumber"
              placeholder="Serial Number"
              value={form.serialNumber}
              onChange={handleChange}
              required
            />
            <textarea
              className="border border-gray-300 p-3 w-full rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150"
              name="notes"
              placeholder="Notes (Optional)"
              value={form.notes}
              onChange={handleChange}
              rows="3"
            />
            <div className="flex items-center space-x-2">
              <label htmlFor="status" className="text-gray-600 font-medium">Status:</label>
              <select
                id="status"
                className="border border-gray-300 p-3 rounded-lg focus:ring-blue-500 focus:border-blue-500 transition duration-150 flex-1"
                name="status"
                value={form.status}
                onChange={handleChange}
              >
                <option value="not started">Not Started</option>
                <option value="in progress">In Progress</option>
                <option value="finished">Finished</option>
              </select>
            </div>
          </div>

          {/* Components Section */}
          <div className="mt-6 pt-4 border-t">
            <h3 className="text-lg font-bold mb-3 text-gray-700 flex justify-between items-center">
              Device Components
              <button
                type="button"
                onClick={addComponentField}
                className="bg-blue-600 text-white px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-blue-700 transition duration-150 shadow-md hover:shadow-lg"
              >
                + Add Component
              </button>
            </h3>
            <div className="space-y-3">
              {form.components.map((comp, idx) => (
                <div key={idx} className="flex flex-col sm:flex-row gap-2 p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <input
                    className="border border-gray-300 p-2 rounded-lg flex-1 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                    placeholder="Component Name"
                    value={comp.name}
                    onChange={(e) => handleComponentChange(idx, "name", e.target.value)}
                    required
                  />
                  <select
                    className="border border-gray-300 p-2 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 w-full sm:w-auto"
                    value={comp.state}
                    onChange={(e) => handleComponentChange(idx, "state", e.target.value)}
                  >
                    <option value="not started">Not Started</option>
                    <option value="in progress">In Progress</option>
                    <option value="finished">Finished</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeComponentField(idx)}
                    className="bg-red-500 text-white p-2 rounded-lg hover:bg-red-600 transition duration-150 font-medium w-full sm:w-auto"
                    aria-label="Remove component"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
            {form.components.length === 0 && (
                <p className="text-sm text-gray-500 text-center py-2">No components added yet.</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className={`mt-6 w-full text-white font-bold py-3 rounded-lg shadow-lg transition duration-300 ease-in-out transform hover:scale-[1.01] ${
              editingId
                ? "bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500"
                : "bg-green-600 hover:bg-green-700 focus:ring-green-500"
            } focus:outline-none focus:ring-4`}
          >
            {editingId ? "Save Changes" : "Add Device"}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setForm({ name: "", serialNumber: "", notes: "", status: "not started", components: [] });
              }}
              className="mt-3 w-full bg-gray-400 text-white font-bold py-3 rounded-lg shadow-md hover:bg-gray-500 transition duration-300"
            >
              Cancel Edit
            </button>
          )}
        </form>

        {/* Device List */}
        <h2 className="text-3xl font-bold mb-6 text-center text-gray-800">
          Available Devices ({devices.length})
        </h2>
        {devices.length === 0 ? (
          <p className="text-center text-gray-500 text-lg py-10 bg-white rounded-xl shadow-inner">
            No devices found. Start by adding a new device above!
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {devices.map((device) => (
              <div key={device._id} className="bg-white p-6 rounded-xl shadow-md hover:shadow-xl transition duration-300 border border-gray-100 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-bold text-gray-800 truncate pr-2">{device.name}</h3>
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full capitalize whitespace-nowrap ${getStatusBadge(device.status)}`}
                    >
                      {device.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">
                    <span className="font-semibold">Serial:</span> {device.serialNumber}
                  </p>
                  <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                    <span className="font-semibold">Notes:</span> {device.notes || "N/A"}
                  </p>

                  <div className="mt-4 border-t pt-3">
                    <h4 className="font-bold text-gray-700 mb-1 text-sm">Components:</h4>
                    <ul className="list-none space-y-1 text-sm">
                      {device.components.length > 0 ? (
                        device.components.map((c, idx) => (
                          <li key={idx} className="flex justify-between items-center text-gray-700 bg-gray-50 p-1 rounded">
                            <span className="truncate mr-2">{c.name}</span>
                            <span
                              className={`text-xs font-medium px-2 py-0.5 rounded-full capitalize ${getStatusBadge(c.state)}`}
                            >
                              {c.state}
                            </span>
                          </li>
                        ))
                      ) : (
                        <li className="text-gray-500 italic text-xs">No components listed.</li>
                      )}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 flex gap-3 justify-end pt-3 border-t">
                  <button
                    className="bg-indigo-500 text-white px-4 py-2 text-sm rounded-lg hover:bg-indigo-600 transition duration-150 font-semibold shadow-md"
                    onClick={() => handleEdit(device)}
                    aria-label={`Edit ${device.name}`}
                  >
                    Edit
                  </button>
                  <button
                    className="bg-red-500 text-white px-4 py-2 text-sm rounded-lg hover:bg-red-600 transition duration-150 font-semibold shadow-md"
                    onClick={() => handleDelete(device._id)}
                    aria-label={`Delete ${device.name}`}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;