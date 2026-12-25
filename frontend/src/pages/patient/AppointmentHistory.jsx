import React, { useMemo, useState } from 'react';
import DataTable from '../../components/common/DataTable.jsx';
import Modal from '../../components/common/Modal.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { formatCurrency, formatDate } from '../../utils/formatters.js';

const AppointmentHistory = () => {
  const { user } = useAuth();
  const { appointments, consultations } = useClinic();
  const [selected, setSelected] = useState(null);

  const history = useMemo(() => {
    const pid = user?.patientId || user?.id;
    return appointments.filter(
      (a) =>
        (a.patientId === pid || a.patientName === user?.fullName) &&
        ['Completed', 'Cancelled', 'Rejected'].includes(a.status)
    );
  }, [appointments, user]);

  const columns = [
    {
      key: 'code',
      label: 'Code',
      render: (row) => <span className="fw-bold text-primary tabular-nums">{row.code}</span>,
    },
    {
      key: 'doctorName',
      label: 'Specialist',
      render: (row) => (
        <div>
          <div className="fw-semibold">{row.doctorName}</div>
          <div className="text-muted small">{row.department}</div>
        </div>
      ),
    },
    {
      key: 'date',
      label: 'Date & Time',
      render: (row) => (
        <span className="tabular-nums">
          {formatDate(row.date)} • {row.time}
        </span>
      ),
    },
    {
      key: 'fee',
      label: 'Fee',
      render: (row) => <span className="tabular-nums">{formatCurrency(row.fee)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: 'actions',
      label: 'Summary',
      render: (row) => (
        <button
          type="button"
          className="btn btn-cp-outline btn-sm"
          onClick={() => setSelected(row)}
        >
          <i className="bi bi-file-earmark-medical me-1" />
          View Notes
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout pageTitle="Appointment History">
      <div className="cp-card">
        <div className="p-4 border-bottom">
          <h5 className="fw-bold font-heading mb-1">Past Visits & Consultation Records</h5>
          <p className="text-muted small mb-0">
            Access completed consultation summaries, diagnoses, and demo prescription records.
          </p>
        </div>
        <DataTable
          columns={columns}
          data={history}
          emptyTitle="No historical visits yet"
          emptyDescription="Completed and closed appointments will be archived here."
        />
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Visit Record — ${selected?.code || ''}`}
        subtitle={selected ? `${selected.doctorName} • ${formatDate(selected.date)}` : ''}
      >
        {selected && (
          <div className="small d-flex flex-column gap-3">
            <div>
              <strong>Reason:</strong> {selected.reason}
            </div>
            {consultations[selected.id] ? (
              <div className="p-3 rounded-3 bg-light border">
                <div className="mb-2">
                  <strong>Diagnosis:</strong> {consultations[selected.id].diagnosis}
                </div>
                <div className="mb-2 text-muted">{consultations[selected.id].notes}</div>
                {consultations[selected.id].prescriptions?.length > 0 && (
                  <>
                    <div className="fw-bold mt-2 mb-1">Prescriptions (Demo Only):</div>
                    <ul className="mb-0 ps-3">
                      {consultations[selected.id].prescriptions.map((rx, idx) => (
                        <li key={idx}>
                          {rx.medicine} ({rx.dosage}) — {rx.frequency} for {rx.duration}
                        </li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ) : (
              <div className="text-muted">
                No consultation record attached to this {selected.status.toLowerCase()} appointment.
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
};

export default AppointmentHistory;
