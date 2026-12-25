import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppointmentCard from '../../components/common/AppointmentCard.jsx';
import ConfirmationDialog from '../../components/common/ConfirmationDialog.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import Modal from '../../components/common/Modal.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

const MyAppointments = () => {
  const { user } = useAuth();
  const { appointments, consultations, cancelAppointment, busy } = useClinic();

  const [tab, setTab] = useState('all');
  const [viewingApt, setViewingApt] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const myAppointments = useMemo(() => {
    const pid = user?.patientId || user?.id;
    const mine = appointments.filter(
      (a) => a.patientId === pid || a.patientName === user?.fullName
    );
    if (tab === 'upcoming') {
      return mine.filter((a) => ['Pending', 'Approved'].includes(a.status));
    }
    if (tab === 'past') {
      return mine.filter((a) => ['Completed', 'Cancelled', 'Rejected'].includes(a.status));
    }
    return mine;
  }, [appointments, user, tab]);

  return (
    <DashboardLayout pageTitle="My Appointments">
      <div className="cp-card p-3 p-md-4 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div className="btn-group" role="group" aria-label="Filter appointments">
          {[
            { key: 'all', label: 'All Appointments' },
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'past', label: 'Past & Closed' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              className={`btn btn-sm ${
                tab === item.key ? 'btn-cp-primary' : 'btn-cp-outline'
              }`}
              onClick={() => setTab(item.key)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Link to="/patient/book" className="btn btn-cp-primary btn-sm">
          <i className="bi bi-calendar-plus me-1" />
          New Appointment
        </Link>
      </div>

      {myAppointments.length === 0 ? (
        <div className="cp-card">
          <EmptyState
            icon="bi-calendar-x"
            title="No appointments in this view"
            description="Switch filters or schedule a new clinic appointment."
            action={
              <Link to="/patient/book" className="btn btn-cp-primary btn-sm">
                Book Appointment
              </Link>
            }
          />
        </div>
      ) : (
        <div className="row g-3">
          {myAppointments.map((apt) => (
            <div key={apt.id} className="col-md-6 col-xl-4">
              <AppointmentCard
                appointment={apt}
                onViewDetails={setViewingApt}
                onCancel={setCancelTarget}
              />
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(viewingApt)}
        onClose={() => setViewingApt(null)}
        title={`Appointment ${viewingApt?.code || ''}`}
        subtitle={viewingApt ? `${viewingApt.doctorName} • ${viewingApt.department}` : ''}
      >
        {viewingApt && (
          <div className="d-flex flex-column gap-3 small">
            <div className="d-flex justify-content-between align-items-center p-3 rounded-3 bg-light">
              <div>
                <div className="text-muted">Scheduled For</div>
                <div className="fw-bold">
                  {formatDate(viewingApt.date)} at {viewingApt.time}
                </div>
              </div>
              <StatusBadge status={viewingApt.status} />
            </div>

            <div>
              <div className="text-muted">Visit Reason</div>
              <div className="fw-medium">{viewingApt.reason}</div>
            </div>

            <div>
              <div className="text-muted">Consultation Fee</div>
              <div className="fw-bold text-success">{formatCurrency(viewingApt.fee)}</div>
            </div>

            {consultations[viewingApt.id] && (
              <div className="p-3 rounded-3 border bg-white">
                <h6 className="fw-bold text-primary mb-2">
                  <i className="bi bi-clipboard2-pulse me-1" />
                  Doctor Consultation & Prescription (Demo)
                </h6>
                <div className="mb-1">
                  <strong>Diagnosis:</strong> {consultations[viewingApt.id].diagnosis}
                </div>
                <div className="text-muted mb-2">{consultations[viewingApt.id].notes}</div>
                {consultations[viewingApt.id].prescriptions?.length > 0 && (
                  <ul className="list-group list-group-flush">
                    {consultations[viewingApt.id].prescriptions.map((rx, idx) => (
                      <li key={idx} className="list-group-item px-0 py-1">
                        <strong>{rx.medicine}</strong> — {rx.dosage} • {rx.frequency} ({rx.duration})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmationDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={async () => {
          await cancelAppointment(cancelTarget.id, 'Cancelled by patient');
          setCancelTarget(null);
        }}
        title="Cancel Appointment"
        message={`Are you sure you want to cancel appointment ${cancelTarget?.code} with ${cancelTarget?.doctorName} on ${formatDate(cancelTarget?.date)}?`}
        confirmText="Cancel Appointment"
        variant="danger"
        loading={busy}
      />
    </DashboardLayout>
  );
};

export default MyAppointments;
