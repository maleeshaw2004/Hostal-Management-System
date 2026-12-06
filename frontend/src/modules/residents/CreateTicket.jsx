import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../lib/api";
import "./CreateTicket.css";

const MAX_FILES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function CreateTicket() {
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [building, setBuilding] = useState("");
    const [floor, setFloor] = useState("");
    const [room, setRoom] = useState("");
    const [description, setDescription] = useState("");
    const [photos, setPhotos] = useState([]);
    const [error, setError] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [ticketId, setTicketId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const addPhotos = (fileList) => {
        const incoming = Array.from(fileList || []);
        setError("");

        const validImages = incoming.filter((file) => {
            if (!file.type.startsWith("image/")) {
                setError("Please select image files only.");
                return false;
            }
            if (file.size > MAX_FILE_SIZE) {
                setError("Each image must be 5 MB or smaller.");
                return false;
            }
            return true;
        });

        setPhotos((current) => {
            const remaining = MAX_FILES - current.length;
            if (validImages.length > remaining) {
                setError("You can upload up to 5 images.");
            }
            return [...current, ...validImages.slice(0, remaining)];
        });
    };

    const handleFileInput = (event) => {
        addPhotos(event.target.files);
        event.target.value = "";
    };

    const handleDrop = (event) => {
        event.preventDefault();
        addPhotos(event.dataTransfer.files);
    };

    const removePhoto = (index) => {
        setPhotos((current) => current.filter((_, itemIndex) => itemIndex !== index));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");
        setIsSubmitting(true);

        const formData = new FormData();
        formData.append("title", title);
        formData.append("category", category);
        formData.append("building", building);
        formData.append("floor", floor);
        formData.append("unitNumber", room);
        formData.append("description", description);
        photos.forEach((photo) => formData.append("photos", photo));

        try {
            const response = await api.post("/resident/tickets", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setTicketId(response.data.ticketId);
            setSubmitted(true);
        } catch (submitError) {
            setError(
                submitError.response?.data?.message ||
                "Ticket eka save karanna bari una. Backend eka saha database connection eka check karala ayeth try karanna."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="dashboard create-ticket-page">
            <header className="dashboard-header">
                <div className="dashboard-logo">
                    <h1>Fixora</h1>
                    <span>Hostel Maintenance Management</span>
                </div>
            </header>

            <main className="create-ticket-content">
                <div className="create-ticket-heading">
                    <button type="button" className="ticket-back-button" onClick={() => navigate("/resident/dashboard")} aria-label="Back to dashboard">
                        ←
                    </button>
                    <div>
                        <h1>Create Maintenance Ticket</h1>
                        <p>Tickets&nbsp; › &nbsp;Create New</p>
                    </div>
                </div>

                {submitted ? (
                    <section className="ticket-demo-confirmation" role="status">
                        <h2>Ticket saved successfully</h2>
                        <p>Ticket ID: {ticketId}. Your maintenance request is now pending.</p>
                        <button type="button" onClick={() => navigate("/resident/dashboard")}>Back to Dashboard</button>
                    </section>
                ) : (
                    <form className="create-ticket-form" onSubmit={handleSubmit}>
                        <section className="ticket-issue-panel">
                            <h2>Issue Information</h2>

                            <label htmlFor="ticket-title">Title <span>*</span></label>
                            <input id="ticket-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Water leakage in bathroom" required />

                            <label htmlFor="ticket-category">Category <span>*</span></label>
                            <select id="ticket-category" value={category} onChange={(event) => setCategory(event.target.value)} required>
                                <option value="">Select Category</option>
                                <option>Plumbing</option>
                                <option>Electrical</option>
                                <option>Air conditioning</option>
                                <option>Furniture</option>
                                <option>Cleaning</option>
                                <option>Other</option>
                            </select>

                            <label>Location <span>*</span></label>
                            <div className="ticket-location-fields">
                                <input aria-label="Building" value={building} onChange={(event) => setBuilding(event.target.value)} placeholder="Building" required />
                                <input aria-label="Floor" value={floor} onChange={(event) => setFloor(event.target.value)} placeholder="Floor" required />
                                <input aria-label="Room" value={room} onChange={(event) => setRoom(event.target.value)} placeholder="Room" required />
                            </div>

                            <label htmlFor="ticket-description">Description <span>*</span></label>
                            <textarea id="ticket-description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the issue in detail..." rows="4" required />

                            <label htmlFor="ticket-photos" className="ticket-upload-label">Upload Photos</label>
                            <label htmlFor="ticket-photos" className="ticket-dropzone" onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
                                <span className="ticket-upload-icon" aria-hidden="true">⇧</span>
                                <strong>Drag and drop images here</strong>
                                <span>or click to browse</span>
                            </label>
                            <input id="ticket-photos" className="ticket-file-input" type="file" accept="image/jpeg,image/png" multiple onChange={handleFileInput} />
                            <p className="ticket-upload-hint">You can upload up to 5 images (JPG, PNG - Max 5MB each)</p>

                            {photos.length > 0 && (
                                <div className="ticket-photo-list">
                                    {photos.map((photo, index) => (
                                        <div className="ticket-photo-preview" key={`${photo.name}-${photo.lastModified}-${index}`}>
                                            <img src={URL.createObjectURL(photo)} alt={photo.name} />
                                            <button type="button" onClick={() => removePhoto(index)} aria-label={`Remove ${photo.name}`}>×</button>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {error && <p className="ticket-form-error" role="alert">{error}</p>}
                        </section>

                        <div className="ticket-form-actions">
                            <button type="button" className="ticket-cancel-button" onClick={() => navigate("/resident/dashboard")}>Cancel</button>
                            <button type="submit" className="ticket-submit-button" disabled={isSubmitting}>
                                {isSubmitting ? "Saving..." : "Submit Ticket"}
                            </button>
                        </div>
                    </form>
                )}
            </main>
        </div>
    );
}

export default CreateTicket;
