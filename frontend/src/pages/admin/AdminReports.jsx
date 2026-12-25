import React, { useMemo } from 'react';
import StatCard from '../../components/common/StatCard.jsx';
import DashboardLayout from '../../components/layout/DashboardLayout.jsx';
import { useClinic } from '../../context/ClinicContext.jsx';
import { DEPARTMENTS } from '../../data/mockData.js';
import { formatCurrency } from '../../utils/formatters.js';

const AdminReports = () => {
  const { appointments, doctors, showToast } = useClinic();

  const metrics = useMemo(() => {
    const completed = appointments.filter((a) => a.status === 'Completed');
    const revenue = completed.reduce((sum, a) => sum + Number(a.fee || 0), 0);
    const completionRate = appointments.length
      ? Math.round((completed.length / appointments.length) * 100)
      : 0;

    const byDept = DEPARTMENTS.map((dept) => {
      const deptApts = appointments.filter((a) => a.department === dept);
      const deptDone = deptApts.filter((a) => a.status === 'Completed');
      return {
        department: dept,
        total: deptApts.length,
        completed: deptDone.length,
        pending: deptApts.filter((a) => a.status === 'Pending').length,
        revenue: deptDone.reduce((s, a) => s + Number(a.fee || 0), 0),
        doctorCount: doctors.filter((d) => d.department === dept).length,
      };
    });

    return { completedCount: completed.length, revenue, completionRate, byDept };
  }, [appointments, doctors]);

  const handleExportCSV = () => {
    const headers = ['Code', 'Patient', 'Doctor', 'Department', 'Date', 'Time', 'Status', 'Fee'];
    const rows = appointments.map((a) => [
      a.code,
      `"${a.patientName}"`,
      `"${a.doctorName}"`,
      `"${a.department}"`,
      a.date,
      a.time,
      a.status,
      a.fee || 0,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'carepulse-appointments-report.csv';
    link.click();
    URL.revokeObjectURL(url);
    showToast({
      title: 'Report Exported',
      message: 'Downloaded carepulse-appointments-report.csv',
    });
  };

  return (
    <DashboardLayout pageTitle="Clinic Reports">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h5 className="fw-bold font-heading mb-1">Operational & Financial Summary</h5>
          <p className="text-muted small mb-0">
            Department appointment volume, completion efficiency, and consultation fee totals.
          </p>
        </div>
        <button type="button" className="btn btn-cp-primary" onClick={handleExportCSV}>
          <i className="bi bi-download me-2" />
          Export Appointments CSV
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-4">
          <StatCard
            title="Completed Revenue"
            value={formatCurrency(metrics.revenue)}
            subtitle={`Across ${metrics.completedCount} completed visits`}
            icon="bi-cash-stack"
            color="green"
          />
        </div>
        <div className="col-md-4">
          <StatCard
            title="Completion Rate"
            value={`${metrics.completionRate}%`}
            subtitle="Completed vs. total booked appointments"
            icon="bi-graph-up-arrow"
            color="primary"
          />
        </div>
        <div className="col-md-4">
          <StatCard
            title="Active Departments"
            value={DEPARTMENTS.length}
            subtitle={`${doctors.filter((d) => d.status === 'Active').length} active clinicians`}
            icon="bi-hospital"
            color="teal"
          />
        </div>
      </div>

      <div className="cp-card">
        <div className="p-4 border-bottom">
          <h6 className="fw-bold mb-0 font-heading">Department Breakdown</h6>
        </div>
        <div className="table-responsive">
          <table className="table cp-table">
            <thead>
              <tr>
                <th>Department</th>
                <th>Doctors</th>
                <th>Total Appointments</th>
                <th>Pending</th>
                <th>Completed</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {metrics.byDept.map((row) => (
                <tr key={row.department}>
                  <td className="fw-semibold">{row.department}</td>
                  <td className="tabular-nums">{row.doctorCount}</td>
                  <td className="tabular-nums">{row.total}</td>
                  <td className="tabular-nums text-warning fw-semibold">{row.pending}</td>
                  <td className="tabular-nums text-success fw-semibold">{row.completed}</td>
                  <td className="tabular-nums fw-bold">{formatCurrency(row.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminReports;
