import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DoctorCard from '../../components/common/DoctorCard.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Modal from '../../components/common/Modal.jsx';
import SearchBar from '../../components/common/SearchBar.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { DEPARTMENTS } from '../../data/mockData.js';
import useDebounce from '../../hooks/useDebounce.js';
import { formatCurrency, getInitials } from '../../utils/formatters.js';

const FindDoctors = () => {
  const { doctors } = useClinic();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 200);
  const [department, setDepartment] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const filteredDoctors = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return doctors.filter((doc) => {
      const matchesSearch =
        !q ||
        doc.fullName.toLowerCase().includes(q) ||
        doc.specialization.toLowerCase().includes(q) ||
        doc.department.toLowerCase().includes(q);
      const matchesDept = !department || doc.department === department;
      return matchesSearch && matchesDept;
    });
  }, [doctors, debouncedSearch, department]);

  return (
    <DashboardLayout pageTitle="Find Doctors">
      <div className="cp-card p-4 mb-4">
        <div className="row g-3 align-items-center">
          <div className="col-md-7">
            <SearchBar
              value={search}
              onChange={setSearch}
              onClear={() => setSearch('')}
              placeholder="Search specialists by name, department, or condition..."
            />
          </div>
          <div className="col-md-5">
            <select
              className="form-select"
              style={{ borderRadius: 10, height: 42 }}
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {filteredDoctors.length === 0 ? (
        <div className="cp-card">
          <EmptyState
            icon="bi-search-heart"
            title="No specialists found"
            description="Try clearing your search or choosing another department."
          />
        </div>
      ) : (
        <div className="row g-4">
          {filteredDoctors.map((doc) => (
            <div key={doc.id} className="col-md-6 col-xl-4">
              <DoctorCard
                doctor={doc}
                onViewProfile={setSelectedDoctor}
                onBook={(d) => navigate(`/patient/book?doctorId=${d.id}`)}
              />
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedDoctor)}
        onClose={() => setSelectedDoctor(null)}
        title={selectedDoctor?.fullName || 'Specialist Profile'}
        subtitle={selectedDoctor ? `${selectedDoctor.department} • ${selectedDoctor.qualification}` : ''}
      >
        {selectedDoctor && (
          <div className="d-flex flex-column gap-3 small">
            <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-light">
              <div
                className="cp-avatar text-white"
                style={{ width: 54, height: 54, backgroundColor: selectedDoctor.avatarColor || '#2563EB' }}
              >
                {getInitials(selectedDoctor.fullName)}
              </div>
              <div className="flex-grow-1">
                <div className="fw-bold fs-6">{selectedDoctor.fullName}</div>
                <div className="text-primary fw-semibold">{selectedDoctor.specialization}</div>
              </div>
              <StatusBadge status={selectedDoctor.status} />
            </div>

            <p className="text-muted mb-0">{selectedDoctor.bio}</p>

            <div className="row g-2">
              <div className="col-6">
                <div className="text-muted">Experience</div>
                <div className="fw-bold">{selectedDoctor.experience} Years</div>
              </div>
              <div className="col-6">
                <div className="text-muted">Consultation Fee</div>
                <div className="fw-bold text-success">{formatCurrency(selectedDoctor.consultationFee)}</div>
              </div>
            </div>

            <div>
              <div className="text-muted mb-1">Consultation Slots</div>
              <div className="d-flex flex-wrap gap-1">
                {(selectedDoctor.timeSlots || []).map((slot) => (
                  <span key={slot} className="badge text-bg-light border">
                    {slot}
                  </span>
                ))}
              </div>
            </div>

            {selectedDoctor.status === 'Active' && (
              <div className="pt-2 border-top d-flex justify-content-end">
                <button
                  type="button"
                  className="btn btn-cp-primary"
                  onClick={() => navigate(`/patient/book?doctorId=${selectedDoctor.id}`)}
                >
                  <i className="bi bi-calendar-plus me-2" />
                  Book with {selectedDoctor.fullName}
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default FindDoctors;
