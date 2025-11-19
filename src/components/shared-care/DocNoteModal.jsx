import React, { useState } from 'react';
import './DocNoteModal.css';

const DocNoteModal = ({ motherName, ga, edd, referralData, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    bp: '',
    hr: '',
    weight: '',
    fundalHeight: '',
    fetalHeartRate: '',
    impression: '',
    referralReason: referralData?.reason || '',
    receivingFacility: referralData?.facility || '',
    contact: referralData?.contact || ''
  });

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    const printContent = `
      <html>
        <head>
          <title>Referral Note - ${motherName}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #333; }
            .info-section { margin: 20px 0; }
            .info-row { margin: 10px 0; }
            .checklist { margin: 20px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #f2f2f2; }
          </style>
        </head>
        <body>
          <h1>Referral Note</h1>
          <div class="info-section">
            <h2>Patient Information</h2>
            <div class="info-row"><strong>Name:</strong> ${motherName}</div>
            <div class="info-row"><strong>GA:</strong> ${ga ? `${ga.weeks} weeks ${ga.days} days` : 'Not calculated'}</div>
            <div class="info-row"><strong>EDD:</strong> ${edd ? `${edd.year}-${String(edd.month).padStart(2, '0')}-${String(edd.day).padStart(2, '0')}` : 'Not calculated'}</div>
            <div class="info-row"><strong>Date:</strong> ${new Date().toLocaleDateString()}</div>
            <div class="info-row"><strong>Time:</strong> ${new Date().toLocaleTimeString()}</div>
          </div>
          
          <div class="info-section">
            <h2>Vital Signs</h2>
            <table>
              <tr><th>Parameter</th><th>Value</th></tr>
              <tr><td>Blood Pressure</td><td>${formData.bp || 'Not recorded'}</td></tr>
              <tr><td>Heart Rate</td><td>${formData.hr || 'Not recorded'}</td></tr>
              <tr><td>Weight</td><td>${formData.weight || 'Not recorded'}</td></tr>
              <tr><td>Fundal Height</td><td>${formData.fundalHeight || 'Not recorded'}</td></tr>
              <tr><td>Fetal Heart Rate</td><td>${formData.fetalHeartRate || 'Not recorded'}</td></tr>
            </table>
          </div>

          <div class="info-section">
            <h2>Clinical Impression</h2>
            <p>${formData.impression || 'Not documented'}</p>
          </div>

          <div class="info-section">
            <h2>Referral Information</h2>
            <div class="info-row"><strong>Reason:</strong> ${formData.referralReason || 'Not specified'}</div>
            <div class="info-row"><strong>Receiving Facility:</strong> ${formData.receivingFacility || 'Not specified'}</div>
            <div class="info-row"><strong>Contact:</strong> ${formData.contact || 'Not specified'}</div>
          </div>

          <div class="info-section">
            <p><em>Generated on ${new Date().toLocaleString()}</em></p>
          </div>
        </body>
      </html>
    `;
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  const handleSave = () => {
    onSave(formData);
  };

  return (
    <div className="doc-modal-overlay" onClick={onClose}>
      <div className="doc-modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="doc-modal-header">
          <h2>Generate Referral Note</h2>
          <button className="close-button" onClick={onClose}>×</button>
        </div>

        <div className="doc-modal-body">
          <div className="referral-form-section">
            <h3>Patient Information</h3>
            <div className="info-display">
              <p><strong>Name:</strong> {motherName}</p>
              <p><strong>GA:</strong> {ga ? `${ga.weeks} weeks ${ga.days} days` : 'Not calculated'}</p>
              <p><strong>EDD:</strong> {edd ? `${edd.year}-${String(edd.month).padStart(2, '0')}-${String(edd.day).padStart(2, '0')}` : 'Not calculated'}</p>
            </div>
          </div>

          <div className="referral-form-section">
            <h3>Vital Signs</h3>
            <div className="form-grid">
              <label>
                Blood Pressure:
                <input
                  type="text"
                  value={formData.bp}
                  onChange={(e) => handleChange('bp', e.target.value)}
                  placeholder="e.g., 120/80"
                />
              </label>
              <label>
                Heart Rate:
                <input
                  type="text"
                  value={formData.hr}
                  onChange={(e) => handleChange('hr', e.target.value)}
                  placeholder="bpm"
                />
              </label>
              <label>
                Weight (kg):
                <input
                  type="text"
                  value={formData.weight}
                  onChange={(e) => handleChange('weight', e.target.value)}
                />
              </label>
              <label>
                Fundal Height (cm):
                <input
                  type="text"
                  value={formData.fundalHeight}
                  onChange={(e) => handleChange('fundalHeight', e.target.value)}
                />
              </label>
              <label>
                Fetal Heart Rate:
                <input
                  type="text"
                  value={formData.fetalHeartRate}
                  onChange={(e) => handleChange('fetalHeartRate', e.target.value)}
                  placeholder="bpm"
                />
              </label>
            </div>
          </div>

          <div className="referral-form-section">
            <h3>Clinical Impression</h3>
            <textarea
              className="impression-textarea"
              value={formData.impression}
              onChange={(e) => handleChange('impression', e.target.value)}
              placeholder="Document clinical findings and impression..."
              rows="4"
            />
          </div>

          <div className="referral-form-section">
            <h3>Referral Details</h3>
            <label>
              Referral Reason:
              <textarea
                className="referral-textarea"
                value={formData.referralReason}
                onChange={(e) => handleChange('referralReason', e.target.value)}
                placeholder="Document reason for referral..."
                rows="3"
              />
            </label>
            <label>
              Receiving Facility:
              <input
                type="text"
                className="referral-input"
                value={formData.receivingFacility}
                onChange={(e) => handleChange('receivingFacility', e.target.value)}
                placeholder="Facility name"
              />
            </label>
            <label>
              Contact Information:
              <input
                type="text"
                className="referral-input"
                value={formData.contact}
                onChange={(e) => handleChange('contact', e.target.value)}
                placeholder="Phone/Contact"
              />
            </label>
          </div>
        </div>

        <div className="doc-modal-footer">
          <button className="action-button" onClick={handleSave}>Save</button>
          <button className="action-button primary" onClick={handlePrint}>Print Referral Note</button>
          <button className="action-button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default DocNoteModal;

