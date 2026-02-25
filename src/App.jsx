import React, { useState } from "react";

const DEMO_USERS = [
  { id: "sarah", name: "Sarah Johnson", email: "sarah.j@example.com", password: "demo123", role: "user" },
  { id: "mike", name: "Mike Chen", email: "mike.chen@example.com", password: "demo123", role: "user" },
  { id: "u247", name: "2400080247", email: "2400080247@kluniversity.in", password: "demo123", role: "user" },
  { id: "u241", name: "2400080241", email: "2400080241@kluniversity.in", password: "demo123", role: "user" },
];
const DEMO_ADMINS = [
  { id: "admin1", name: "2400080208", email: "admin@certify.com", password: "admin123", role: "admin" },
];

const INITIAL_CERTS = [
  { id: "c1", userId: "sarah", title: "AWS Certified Solutions Architect", org: "Amazon Web Services", certNum: "AWS-CSA-2024-001", category: "Cloud Computing", issueDate: "2024-01-15", expDate: "2027-01-15", description: "Professional-level certification for designing distributed systems on AWS", credUrl: "https://aws.amazon.com/verification/AWS-CSA-2024-001", verified: true },
  { id: "c2", userId: "sarah", title: "Project Management Professional (PMP)", org: "Project Management Institute", certNum: "PMI-PMP-2023-456", category: "Project Management", issueDate: "2023-06-20", expDate: "2026-06-20", description: "Globally recognized certification for project management professionals", credUrl: "https://pmi.org/certifications/verify/PMI-PMP-2023-456", verified: true },
  { id: "c3", userId: "sarah", title: "Certified Information Systems Security Professional", org: "(ISC)²", certNum: "CISSP-2021-789", category: "Cybersecurity", issueDate: "2021-03-10", expDate: "2024-03-10", description: "Premier certification for IT security professionals", credUrl: "https://isc2.org/verify/CISSP-2021-789", verified: true },
  { id: "c4", userId: "mike", title: "Google Cloud Professional Data Engineer", org: "Google Cloud", certNum: "GCP-PDE-2024-321", category: "Data Engineering", issueDate: "2024-11-01", expDate: "2026-11-01", description: "Professional certification for designing and building data processing systems", credUrl: "https://cloud.google.com/verify/GCP-PDE-2024-321", verified: true },
  { id: "c5", userId: "mike", title: "Certified Kubernetes Administrator", org: "Cloud Native Computing Foundation", certNum: "CKA-2023-654", category: "DevOps", issueDate: "2023-09-15", expDate: "2026-09-15", description: "Demonstrates expertise in Kubernetes administration", credUrl: "https://cncf.io/verify/CKA-2023-654", verified: true },
  { id: "c6", userId: "sarah", title: "Certified ScrumMaster", org: "Scrum Alliance", certNum: "CSM-2022-987", category: "Agile", issueDate: "2022-04-05", expDate: "2026-04-05", description: "Entry-level certification for Scrum practitioners", credUrl: "https://scrumalliance.org/verify/CSM-2022-987", verified: true },
];

const INITIAL_RENEWALS = [
  { id: "r1", userId: "sarah", userName: "Sarah Johnson", certId: "c3", certTitle: "Certified Information Systems Security Professional", org: "(ISC)²", requestDate: "2024-02-20", status: "pending" },
  { id: "r2", userId: "sarah", userName: "Sarah Johnson", certId: "c2", certTitle: "Project Management Professional (PMP)", org: "Project Management Institute", requestDate: "2024-02-15", status: "approved", newExpDate: "2029-06-20" },
];

const CATEGORIES = ["Cloud Computing", "Project Management", "Cybersecurity", "Data Engineering", "DevOps", "Agile", "Other"];

function getStatus(cert) {
  const now = new Date();
  const exp = new Date(cert.expDate);
  const diff = (exp - now) / (1000 * 60 * 60 * 24);
  if (diff < 0) return "expired";
  if (diff <= 60) return "expiring-soon";
  return "active";
}

function daysRemaining(cert) {
  const now = new Date();
  const exp = new Date(cert.expDate);
  return Math.ceil((exp - now) / (1000 * 60 * 60 * 24));
}

function timeAgo(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const years = Math.floor((now - date) / (1000 * 60 * 60 * 24 * 365));
  const months = Math.floor((now - date) / (1000 * 60 * 60 * 24 * 30));
  if (years >= 2) return "over " + years + " years ago";
  if (years === 1) return "about a year ago";
  if (months >= 5) return "almost a year ago";
  if (months >= 2) return "about " + months + " months ago";
  return "recently";
}

function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return (d.getMonth() + 1) + "/" + d.getDate() + "/" + d.getFullYear();
}

function formatDateLong(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #f0f2f8; --surface: #ffffff; --border: #e4e8f0;
    --text: #1a1d2e; --text2: #6b7280; --text3: #9ca3af;
    --blue: #4f63d2; --blue-light: #eef0fb;
    --green: #22c55e; --green-light: #dcfce7;
    --amber: #f59e0b; --amber-light: #fef3c7;
    --red: #ef4444; --red-light: #fee2e2;
    --purple: #a855f7; --purple-light: #f3e8ff;
    --admin-accent: #9333ea;
    --radius: 14px; --shadow: 0 2px 16px rgba(0,0,0,0.07); --shadow-lg: 0 8px 32px rgba(0,0,0,0.12);
  }
  body { font-family: 'Sora', sans-serif; background: var(--bg); color: var(--text); min-height: 100vh; }
  .auth-wrap { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #e8eaf6 0%, #f0f2f8 50%, #ede9fe 100%); padding: 24px; }
  .auth-card { background: var(--surface); border-radius: 24px; padding: 40px 36px; width: 100%; max-width: 480px; box-shadow: var(--shadow-lg); }
  .auth-logo { width: 64px; height: 64px; background: linear-gradient(135deg, #4f63d2, #7c3aed); border-radius: 18px; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; }
  .auth-title { text-align: center; font-size: 28px; font-weight: 700; margin-bottom: 4px; }
  .auth-sub { text-align: center; color: var(--text2); font-size: 14px; margin-bottom: 28px; }
  .tab-bar { display: flex; background: var(--bg); border-radius: 12px; padding: 4px; margin-bottom: 28px; }
  .tab-btn { flex: 1; padding: 10px; border: none; background: transparent; border-radius: 10px; font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 500; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; color: var(--text2); transition: all 0.2s; }
  .tab-btn.active { background: var(--surface); color: var(--text); box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
  .form-label { display: block; font-size: 13px; font-weight: 600; color: var(--text); margin-bottom: 6px; }
  .form-input { width: 100%; padding: 12px 14px 12px 40px; border: 1.5px solid var(--border); border-radius: 10px; font-family: 'Sora', sans-serif; font-size: 14px; background: var(--bg); outline: none; transition: border 0.2s; color: var(--text); }
  .form-input:focus { border-color: var(--blue); background: var(--surface); }
  .input-wrap { position: relative; margin-bottom: 18px; }
  .input-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); }
  .btn-primary { width: 100%; padding: 14px; border: none; border-radius: 12px; font-family: 'Sora', sans-serif; font-size: 15px; font-weight: 600; cursor: pointer; transition: all 0.2s; }
  .btn-user { background: #1a1d2e; color: #fff; }
  .btn-user:hover { background: #2d3250; }
  .btn-admin { background: var(--admin-accent); color: #fff; }
  .btn-admin:hover { background: #7e22ce; }
  .divider { display: flex; align-items: center; gap: 12px; color: var(--text3); font-size: 11px; letter-spacing: 1px; text-transform: uppercase; margin: 18px 0; }
  .divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }
  .btn-demo { width: 100%; padding: 12px; border: 1.5px solid var(--border); border-radius: 12px; background: var(--surface); font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 500; cursor: pointer; color: var(--text); transition: all 0.2s; }
  .btn-demo:hover { border-color: var(--blue); color: var(--blue); }
  .btn-demo.admin { color: var(--admin-accent); border-color: var(--admin-accent); }
  .demo-box { margin-top: 16px; background: #eef0fb; border-radius: 12px; padding: 14px; font-size: 13px; }
  .demo-box.admin { background: var(--purple-light); }
  .demo-box strong { color: var(--blue); display: block; margin-bottom: 6px; font-weight: 600; }
  .demo-box.admin strong { color: var(--admin-accent); }
  .demo-box span { color: var(--text2); line-height: 1.8; display: block; }
  .demo-box em { color: var(--blue); font-style: italic; font-size: 12px; }
  .demo-box.admin em { color: var(--admin-accent); }
  .nav { background: var(--surface); border-bottom: 1px solid var(--border); padding: 0 32px; display: flex; align-items: center; height: 64px; gap: 8px; position: sticky; top: 0; z-index: 100; }
  .nav-brand { display: flex; align-items: center; gap: 10px; margin-right: 20px; }
  .nav-logo { width: 36px; height: 36px; background: linear-gradient(135deg, #4f63d2, #7c3aed); border-radius: 10px; display: flex; align-items: center; justify-content: center; }
  .nav-brand-text .name { font-size: 15px; font-weight: 700; }
  .nav-brand-text .sub { font-size: 11px; color: var(--text2); }
  .nav-links { display: flex; gap: 4px; flex: 1; }
  .nav-link { padding: 8px 16px; border-radius: 10px; font-size: 14px; font-weight: 500; color: var(--text2); cursor: pointer; display: flex; align-items: center; gap: 7px; transition: all 0.2s; border: none; background: transparent; font-family: 'Sora', sans-serif; }
  .nav-link:hover { background: var(--bg); color: var(--text); }
  .nav-link.active { background: var(--blue-light); color: var(--blue); }
  .nav-link.active-admin { background: var(--purple-light); color: var(--admin-accent); }
  .nav-user { margin-left: auto; display: flex; align-items: center; gap: 10px; cursor: pointer; position: relative; }
  .nav-avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg, var(--blue), var(--purple)); display: flex; align-items: center; justify-content: center; color: #fff; font-size: 13px; font-weight: 700; }
  .nav-user-info .uname { font-size: 13px; font-weight: 600; text-align: right; }
  .nav-user-info .urole { font-size: 11px; color: var(--text2); text-align: right; }
  .dropdown { position: absolute; top: calc(100% + 10px); right: 0; background: var(--surface); border: 1px solid var(--border); border-radius: 14px; min-width: 200px; box-shadow: var(--shadow-lg); overflow: hidden; z-index: 200; }
  .dropdown-header { padding: 14px 16px; border-bottom: 1px solid var(--border); }
  .dropdown-header .dname { font-weight: 600; font-size: 14px; }
  .dropdown-header .demail { font-size: 12px; color: var(--text2); }
  .dropdown-item { padding: 12px 16px; display: flex; align-items: center; gap: 10px; font-size: 14px; cursor: pointer; color: var(--text); transition: background 0.15s; }
  .dropdown-item:hover { background: var(--bg); }
  .dropdown-item.danger { color: var(--red); }
  .page { padding: 32px; max-width: 1400px; margin: 0 auto; }
  .page-title { font-size: 32px; font-weight: 700; margin-bottom: 4px; }
  .page-sub { color: var(--text2); font-size: 15px; }
  .stats-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; margin-bottom: 28px; margin-top: 28px; }
  .stat-card { background: var(--surface); border-radius: var(--radius); padding: 20px; display: flex; align-items: center; justify-content: space-between; box-shadow: var(--shadow); }
  .stat-label { font-size: 12px; color: var(--text2); margin-bottom: 6px; font-weight: 500; }
  .stat-val { font-size: 32px; font-weight: 700; }
  .stat-val.green { color: var(--green); }
  .stat-val.amber { color: var(--amber); }
  .stat-val.red { color: var(--red); }
  .stat-val.purple { color: var(--purple); }
  .stat-icon { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; }
  .si-blue { background: var(--blue-light); color: var(--blue); }
  .si-green { background: var(--green-light); color: var(--green); }
  .si-amber { background: var(--amber-light); color: var(--amber); }
  .si-red { background: var(--red-light); color: var(--red); }
  .si-purple { background: var(--purple-light); color: var(--purple); }
  .card { background: var(--surface); border-radius: var(--radius); padding: 24px; box-shadow: var(--shadow); }
  .card-title { font-size: 16px; font-weight: 600; margin-bottom: 4px; }
  .card-sub { font-size: 13px; color: var(--text2); margin-bottom: 18px; }
  .card-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 18px; }
  .view-all { font-size: 13px; color: var(--blue); font-weight: 500; cursor: pointer; display: flex; align-items: center; gap: 4px; }
  .dash-grid { display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin-bottom: 20px; }
  .category-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
  .cat-name { font-size: 13px; font-weight: 500; margin-bottom: 8px; display: flex; justify-content: space-between; }
  .cat-count { background: var(--blue-light); color: var(--blue); padding: 2px 8px; border-radius: 20px; font-size: 11px; font-weight: 600; }
  .progress-bar { height: 6px; background: var(--border); border-radius: 3px; }
  .progress-fill { height: 100%; background: var(--text); border-radius: 3px; }
  .exp-item { border: 1px solid var(--border); border-radius: 12px; padding: 16px; margin-bottom: 12px; }
  .exp-top { display: flex; align-items: center; gap: 12px; }
  .cert-icon { width: 40px; height: 40px; background: linear-gradient(135deg, #4f63d2, #7c3aed); border-radius: 12px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .exp-info { flex: 1; }
  .exp-title { font-size: 14px; font-weight: 600; }
  .exp-org { font-size: 12px; color: var(--text2); }
  .exp-footer { display: flex; align-items: center; justify-content: space-between; margin-top: 10px; font-size: 12px; color: var(--text2); }
  .badge { padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; }
  .badge-active { background: var(--green-light); color: #16a34a; }
  .badge-expired { background: var(--red-light); color: #dc2626; }
  .badge-expiring { background: var(--amber-light); color: #d97706; }
  .badge-pending { background: var(--amber-light); color: #d97706; }
  .badge-approved { background: var(--green-light); color: #16a34a; }
  .activity-item { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
  .activity-item:last-child { border-bottom: none; }
  .activity-dot { width: 32px; height: 32px; background: var(--blue-light); border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--blue); }
  .activity-title { font-size: 13px; font-weight: 500; }
  .activity-time { font-size: 11px; color: var(--text2); }
  .cert-toolbar { background: var(--surface); border-radius: var(--radius); padding: 20px; margin-bottom: 20px; display: flex; gap: 16px; align-items: center; box-shadow: var(--shadow); }
  .search-wrap { flex: 1; position: relative; }
  .search-input { width: 100%; padding: 11px 14px 11px 40px; border: 1.5px solid var(--border); border-radius: 10px; font-family: 'Sora', sans-serif; font-size: 14px; background: var(--bg); outline: none; color: var(--text); transition: border 0.2s; }
  .search-input:focus { border-color: var(--blue); }
  .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); }
  .select-wrap { position: relative; flex: 0 0 200px; }
  .select-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); }
  .filter-select { width: 100%; padding: 11px 36px 11px 36px; border: 1.5px solid var(--border); border-radius: 10px; font-family: 'Sora', sans-serif; font-size: 14px; background: var(--bg); outline: none; color: var(--text); appearance: none; cursor: pointer; }
  .select-arrow { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); pointer-events: none; }
  .filter-tabs { display: flex; gap: 8px; margin-bottom: 20px; }
  .filter-tab { padding: 8px 16px; border: 1.5px solid var(--border); border-radius: 20px; font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; background: var(--surface); color: var(--text2); transition: all 0.2s; }
  .filter-tab.active { background: var(--text); color: #fff; border-color: var(--text); }
  .cert-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
  .cert-card { background: var(--surface); border-radius: var(--radius); padding: 22px; box-shadow: var(--shadow); border: 1px solid var(--border); transition: box-shadow 0.2s; }
  .cert-card:hover { box-shadow: var(--shadow-lg); }
  .cert-card-header { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 14px; }
  .cert-card-info { flex: 1; min-width: 0; }
  .cert-card-title { font-size: 15px; font-weight: 600; margin-bottom: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .cert-card-org { font-size: 12px; color: var(--text2); display: flex; align-items: center; gap: 4px; }
  .cert-desc { font-size: 13px; color: var(--text2); margin-bottom: 14px; line-height: 1.5; }
  .cert-meta { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
  .cert-meta-row { display: flex; align-items: center; justify-content: space-between; font-size: 12px; }
  .cert-meta-label { color: var(--text2); display: flex; align-items: center; gap: 5px; }
  .cert-meta-val { font-weight: 500; }
  .cert-meta-val.red { color: var(--red); font-weight: 600; }
  .cert-meta-val.amber { color: var(--amber); font-weight: 600; }
  .cert-category-tag { background: var(--blue-light); color: var(--blue); padding: 3px 10px; border-radius: 20px; font-size: 11px; font-weight: 500; }
  .cert-actions { display: flex; gap: 10px; }
  .btn-outline { flex: 1; padding: 9px; border: 1.5px solid var(--border); border-radius: 10px; background: transparent; font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; color: var(--text); transition: all 0.2s; }
  .btn-outline:hover { border-color: var(--blue); color: var(--blue); }
  .btn-add { padding: 11px 20px; background: var(--text); color: #fff; border: none; border-radius: 12px; font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.2s; }
  .btn-add:hover { background: #2d3250; }
  .empty-state { text-align: center; padding: 64px 0; color: var(--text3); }
  .empty-title { font-size: 16px; font-weight: 600; color: var(--text2); margin-bottom: 6px; margin-top: 16px; }
  .empty-sub { font-size: 13px; color: var(--text3); }
  .overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 300; display: flex; align-items: center; justify-content: center; padding: 24px; backdrop-filter: blur(4px); }
  .modal { background: var(--surface); border-radius: 20px; width: 100%; max-width: 580px; max-height: 90vh; overflow-y: auto; padding: 32px; box-shadow: var(--shadow-lg); }
  .modal-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 28px; }
  .modal-title { font-size: 20px; font-weight: 700; }
  .modal-sub { font-size: 13px; color: var(--text2); margin-top: 2px; }
  .modal-close { width: 32px; height: 32px; border: none; background: var(--bg); border-radius: 8px; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--text2); font-size: 18px; }
  .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
  .form-field { display: flex; flex-direction: column; gap: 6px; }
  .form-field.full { grid-column: 1 / -1; }
  .form-label2 { font-size: 13px; font-weight: 600; color: var(--text); }
  .form-input2 { padding: 11px 14px; border: 1.5px solid var(--border); border-radius: 10px; font-family: 'Sora', sans-serif; font-size: 14px; background: var(--bg); outline: none; color: var(--text); transition: border 0.2s; width: 100%; }
  .form-input2:focus { border-color: var(--blue); background: var(--surface); }
  textarea.form-input2 { resize: vertical; min-height: 80px; }
  .modal-footer { display: flex; gap: 12px; justify-content: flex-end; margin-top: 28px; }
  .btn-cancel { padding: 12px 24px; border: 1.5px solid var(--border); border-radius: 12px; background: transparent; font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 500; cursor: pointer; color: var(--text); }
  .btn-save { padding: 12px 24px; border: none; border-radius: 12px; background: var(--text); color: #fff; font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; }
  .detail-header { display: flex; gap: 16px; margin-bottom: 24px; }
  .detail-icon { width: 64px; height: 64px; background: linear-gradient(135deg, #4f63d2, #7c3aed); border-radius: 18px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .detail-name { font-size: 20px; font-weight: 700; margin-bottom: 4px; }
  .detail-org { font-size: 14px; color: var(--text2); margin-bottom: 8px; }
  .detail-tags { display: flex; gap: 8px; flex-wrap: wrap; }
  .detail-label { font-size: 12px; font-weight: 600; color: var(--text2); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px; }
  .detail-value { font-size: 14px; font-weight: 500; }
  .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
  .detail-section { margin-bottom: 20px; }
  .admin-header { display: flex; align-items: center; gap: 16px; margin-bottom: 28px; }
  .admin-icon { width: 64px; height: 64px; background: linear-gradient(135deg, var(--admin-accent), #c026d3); border-radius: 18px; display: flex; align-items: center; justify-content: center; }
  .admin-title { font-size: 28px; font-weight: 700; }
  .admin-sub { color: var(--text2); font-size: 14px; }
  .admin-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; margin-bottom: 28px; }
  .admin-tabs { display: flex; gap: 8px; margin-bottom: 24px; }
  .admin-tab { padding: 10px 20px; border: 1.5px solid var(--border); border-radius: 20px; background: var(--surface); font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 500; cursor: pointer; color: var(--text2); transition: all 0.2s; }
  .admin-tab.active { background: var(--text); color: #fff; border-color: var(--text); }
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-size: 12px; font-weight: 600; color: var(--text2); padding: 12px 16px; border-bottom: 2px solid var(--border); }
  td { padding: 14px 16px; font-size: 13px; border-bottom: 1px solid var(--border); vertical-align: middle; }
  tr:last-child td { border-bottom: none; }
  .btn-review { padding: 8px 18px; background: var(--text); color: #fff; border: none; border-radius: 8px; font-family: 'Sora', sans-serif; font-size: 13px; font-weight: 600; cursor: pointer; }
  .section-title { font-size: 18px; font-weight: 700; margin-bottom: 4px; }
  .section-sub { font-size: 13px; color: var(--text2); margin-bottom: 18px; }
  .review-cert { background: var(--bg); border-radius: 12px; padding: 16px; margin-bottom: 20px; }
  .review-cert-title { font-size: 15px; font-weight: 600; margin-bottom: 4px; }
  .review-cert-org { font-size: 12px; color: var(--text2); }
  .review-user { font-size: 13px; color: var(--text2); margin-top: 8px; }
  .review-actions { display: flex; gap: 12px; }
  .btn-approve { flex: 1; padding: 12px; background: var(--green); color: #fff; border: none; border-radius: 12px; font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; }
  .btn-reject { flex: 1; padding: 12px; background: var(--red); color: #fff; border: none; border-radius: 12px; font-family: 'Sora', sans-serif; font-size: 14px; font-weight: 600; cursor: pointer; }
  .new-exp-field { margin-bottom: 20px; }
  .user-name { font-weight: 600; font-size: 13px; }
  .role-badge { padding: 3px 10px; background: var(--border); border-radius: 20px; font-size: 11px; font-weight: 500; }
  .num-badge { padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  .num-green { background: var(--green-light); color: #16a34a; }
  .num-amber { background: var(--amber-light); color: #d97706; }
  .num-gray { background: var(--bg); color: var(--text2); }
  .cert-menu-wrap { position: relative; }
  .cert-menu { padding: 4px; border: none; background: transparent; cursor: pointer; color: var(--text2); border-radius: 6px; font-size: 18px; line-height: 1; }
  .cert-menu:hover { background: var(--bg); }
  @media (max-width: 900px) {
    .stats-grid, .admin-stats { grid-template-columns: repeat(3, 1fr); }
    .cert-grid { grid-template-columns: 1fr 1fr; }
    .dash-grid { grid-template-columns: 1fr; }
    .category-grid { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 600px) {
    .page { padding: 16px; }
    .cert-grid { grid-template-columns: 1fr; }
    .stats-grid, .admin-stats { grid-template-columns: 1fr 1fr; }
    .form-grid { grid-template-columns: 1fr; }
  }
`;

function StatusBadge({ status }) {
  if (status === "active") return <span className="badge badge-active">✓ Active</span>;
  if (status === "expired") return <span className="badge badge-expired">⏰ Expired</span>;
  if (status === "expiring-soon") return <span className="badge badge-expiring">⚠ Expires Soon</span>;
  if (status === "pending") return <span className="badge badge-pending">⏰ Pending</span>;
  if (status === "approved") return <span className="badge badge-approved">✓ approved</span>;
  if (status === "rejected") return <span className="badge badge-expired">✗ rejected</span>;
  return null;
}

function StatCard({ label, value, iconClass, icon, valClass }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className={"stat-val " + (valClass || "")}>{value}</div>
      </div>
      <div className={"stat-icon " + iconClass}>{icon}</div>
    </div>
  );
}

function ExpiryItem({ cert }) {
  const status = getStatus(cert);
  const days = daysRemaining(cert);
  const pct = status === "expired" ? 0 : Math.min(100, Math.max(0, (days / 365) * 100));
  return (
    <div className="exp-item">
      <div className="exp-top">
        <div className="cert-icon"><span style={{ color: "#fff", fontSize: 18 }}>🏅</span></div>
        <div className="exp-info">
          <div className="exp-title">{cert.title}</div>
          <div className="exp-org">{cert.org}</div>
        </div>
        <StatusBadge status={status} />
      </div>
      <div className="exp-footer">
        <span>{status === "expired" ? "Expired" : days + " days remaining"}</span>
        <span>{formatDate(cert.expDate)}</span>
      </div>
      <div style={{ marginTop: 8 }}>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: pct + "%" }} />
        </div>
      </div>
    </div>
  );
}

function LoginPage({ onLogin }) {
  const [tab, setTab] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    const pool = tab === "user" ? DEMO_USERS : DEMO_ADMINS;
    const found = pool.find(function(u) { return u.email === email && u.password === password; });
    if (found) { onLogin(found); return; }
    if (email && password.length >= 4) {
      const newUser = { id: "new-" + Date.now(), name: email.split("@")[0], email: email, password: password, role: tab };
      onLogin(newUser);
    } else {
      setError("Invalid credentials. Try the demo account below.");
    }
  };

  const useDemo = function() {
    if (tab === "user") { setEmail("sarah.j@example.com"); setPassword("demo123"); }
    else { setEmail("admin@certify.com"); setPassword("admin123"); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo"><span style={{ color: "#fff", fontSize: 28 }}>🛡</span></div>
        <div className="auth-title">CertifyPro</div>
        <div className="auth-sub">Professional Certification Tracking Platform</div>
        <div className="tab-bar">
          <button className={"tab-btn " + (tab === "user" ? "active" : "")} onClick={function() { setTab("user"); setError(""); }}>
            👤 User Login
          </button>
          <button className={"tab-btn " + (tab === "admin" ? "active" : "")} onClick={function() { setTab("admin"); setError(""); }}>
            🛡 Admin Login
          </button>
        </div>
        <label className="form-label">{tab === "admin" ? "Admin Email" : "Email"}</label>
        <div className="input-wrap">
          <span className="input-icon">✉</span>
          <input className="form-input" type="email" placeholder={tab === "admin" ? "admin@certify.com" : "your.email@example.com"} value={email} onChange={function(e) { setEmail(e.target.value); setError(""); }} onKeyDown={function(e) { if (e.key === "Enter") handleLogin(); }} />
        </div>
        <label className="form-label">{tab === "admin" ? "Admin Password" : "Password"}</label>
        <div className="input-wrap">
          <span className="input-icon">🔒</span>
          <input className="form-input" type="password" placeholder="••••••••" value={password} onChange={function(e) { setPassword(e.target.value); setError(""); }} onKeyDown={function(e) { if (e.key === "Enter") handleLogin(); }} />
        </div>
        {error && <div style={{ color: "var(--red)", fontSize: 13, marginBottom: 12 }}>{error}</div>}
        <button className={"btn-primary " + (tab === "admin" ? "btn-admin" : "btn-user")} onClick={handleLogin}>
          Sign In as {tab === "admin" ? "Admin" : "User"}
        </button>
        <div className="divider">quick access</div>
        <button className={"btn-demo " + (tab === "admin" ? "admin" : "")} onClick={useDemo}>
          Use Demo {tab === "admin" ? "Admin" : "User"} Account
        </button>
        <div className={"demo-box " + (tab === "admin" ? "admin" : "")}>
          <strong>Demo {tab === "admin" ? "Admin" : "User"} Credentials:</strong>
          <span>Email: {tab === "admin" ? "admin@certify.com" : "sarah.j@example.com"}</span>
          <span>Password: {tab === "admin" ? "admin123" : "demo123"}</span>
          <em>Or enter any email to create a new {tab} account</em>
        </div>
      </div>
    </div>
  );
}

function Nav({ user, page, setPage, onLogout }) {
  const [open, setOpen] = useState(false);
  return (
    <nav className="nav">
      <div className="nav-brand">
        <div className="nav-logo"><span style={{ color: "#fff" }}>🛡</span></div>
        <div className="nav-brand-text">
          <div className="name">CertifyPro</div>
          <div className="sub">Certification Manager</div>
        </div>
      </div>
      <div className="nav-links">
        <button className={"nav-link " + (page === "dashboard" ? "active" : "")} onClick={function() { setPage("dashboard"); }}>⊞ Dashboard</button>
        <button className={"nav-link " + (page === "certifications" ? "active" : "")} onClick={function() { setPage("certifications"); }}>🏅 Certifications</button>
        {user.role === "admin" && (
          <button className={"nav-link " + (page === "admin" ? "active-admin" : "")} onClick={function() { setPage("admin"); }}>⚙ Admin Panel</button>
        )}
      </div>
      <div className="nav-user" onClick={function() { setOpen(function(o) { return !o; }); }}>
        <div className="nav-user-info">
          <div className="uname">{user.name}</div>
          <div className="urole">{user.role === "admin" ? "Admin" : "User"}</div>
        </div>
        <div className="nav-avatar">2</div>
        {open && (
          <div className="dropdown" onClick={function(e) { e.stopPropagation(); }}>
            <div className="dropdown-header">
              <div className="dname">{user.name}</div>
              <div className="demail">{user.email}</div>
            </div>
            <div className="dropdown-item">👤 Profile</div>
            <div className="dropdown-item danger" onClick={function() { setOpen(false); onLogout(); }}>↪ Logout</div>
          </div>
        )}
      </div>
    </nav>
  );
}

function Dashboard({ user, certs, setPage }) {
  const total = certs.length;
  const active = certs.filter(function(c) { return getStatus(c) === "active"; }).length;
  const expiring = certs.filter(function(c) { return getStatus(c) === "expiring-soon"; }).length;
  const expired = certs.filter(function(c) { return getStatus(c) === "expired"; }).length;
  const upcoming = certs.filter(function(c) { return getStatus(c) !== "active" || daysRemaining(c) < 90; }).sort(function(a, b) { return new Date(a.expDate) - new Date(b.expDate); });
  const recent = certs.slice().sort(function(a, b) { return new Date(b.issueDate) - new Date(a.issueDate); }).slice(0, 5);
  const catMap = {};
  certs.forEach(function(c) { catMap[c.category] = (catMap[c.category] || 0) + 1; });
  const categories = Object.entries(catMap);

  return (
    <div className="page">
      <div className="page-title">Welcome back, {user.name}!</div>
      <div className="page-sub">Here's an overview of your certification portfolio</div>
      <div className="stats-grid">
        <StatCard label="Total Certs" value={total} iconClass="si-blue" icon="🏅" />
        <StatCard label="Active" value={active} iconClass="si-green" icon="✓" valClass="green" />
        <StatCard label="Expiring Soon" value={expiring} iconClass="si-amber" icon="⚠" valClass="amber" />
        <StatCard label="Expired" value={expired} iconClass="si-red" icon="⏰" valClass="red" />
        <StatCard label="Pending" value={1} iconClass="si-purple" icon="↑" valClass="purple" />
      </div>
      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Upcoming Expirations</div>
              <div className="card-sub">Certifications requiring attention</div>
            </div>
            <div className="view-all" onClick={function() { setPage("certifications"); }}>View All →</div>
          </div>
          {upcoming.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <div style={{ color: "var(--text2)", fontSize: 14 }}>All certifications are up to date!</div>
            </div>
          ) : upcoming.map(function(c) { return <ExpiryItem key={c.id} cert={c} />; })}
        </div>
        <div className="card">
          <div className="card-title">Recent Activity</div>
          <div className="card-sub">Latest updates</div>
          {recent.map(function(c) {
            return (
              <div key={c.id} className="activity-item">
                <div className="activity-dot">🕐</div>
                <div>
                  <div className="activity-title">{c.title}</div>
                  <div className="activity-time">Issued {timeAgo(c.issueDate)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {categories.length > 0 && (
        <div className="card">
          <div className="card-title">Certifications by Category</div>
          <div className="card-sub">Your expertise across different domains</div>
          <div className="category-grid">
            {categories.map(function(entry) {
              const cat = entry[0];
              const count = entry[1];
              return (
                <div key={cat}>
                  <div className="cat-name">{cat} <span className="cat-count">{count}</span></div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: (count / total * 100) + "%" }} /></div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function Certifications({ user, certs, setCerts }) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [tabFilter, setTabFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [detail, setDetail] = useState(null);

  const filtered = certs.filter(function(c) {
    const s = getStatus(c);
    if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !c.org.toLowerCase().includes(search.toLowerCase())) return false;
    if (catFilter && c.category !== catFilter) return false;
    if (statusFilter === "Active" && s !== "active") return false;
    if (statusFilter === "Expiring Soon" && s !== "expiring-soon") return false;
    if (statusFilter === "Expired" && s !== "expired") return false;
    if (tabFilter === "active" && s !== "active") return false;
    if (tabFilter === "expiring" && s !== "expiring-soon") return false;
    if (tabFilter === "expired" && s !== "expired") return false;
    return true;
  });

  const cats = Array.from(new Set(certs.map(function(c) { return c.category; }).filter(Boolean)));
  const counts = {
    all: certs.length,
    active: certs.filter(function(c) { return getStatus(c) === "active"; }).length,
    expiring: certs.filter(function(c) { return getStatus(c) === "expiring-soon"; }).length,
    expired: certs.filter(function(c) { return getStatus(c) === "expired"; }).length,
  };

  const addCert = function(data) {
    const newCert = Object.assign({}, data, { id: "c" + Date.now(), userId: user.id, verified: false });
    setCerts(function(prev) { return prev.concat(newCert); });
    setShowAdd(false);
  };

  return (
    <div className="page">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <div className="page-title">My Certifications</div>
          <div className="page-sub">Manage and track your professional credentials</div>
        </div>
        <button className="btn-add" onClick={function() { setShowAdd(true); }}>+ Add Certification</button>
      </div>
      <div className="cert-toolbar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input className="search-input" placeholder="Search certifications..." value={search} onChange={function(e) { setSearch(e.target.value); }} />
        </div>
        <div className="select-wrap">
          <span className="select-icon">▼</span>
          <select className="filter-select" value={catFilter} onChange={function(e) { setCatFilter(e.target.value); }}>
            <option value="">All Categories</option>
            {cats.map(function(c) { return <option key={c}>{c}</option>; })}
          </select>
        </div>
        <div className="select-wrap">
          <span className="select-icon">▼</span>
          <select className="filter-select" value={statusFilter} onChange={function(e) { setStatusFilter(e.target.value); }}>
            <option value="">All Status</option>
            <option>Active</option>
            <option>Expiring Soon</option>
            <option>Expired</option>
          </select>
        </div>
      </div>
      <div className="filter-tabs">
        {[["all", "All (" + counts.all + ")"], ["active", "Active (" + counts.active + ")"], ["expiring", "Expiring Soon (" + counts.expiring + ")"], ["expired", "Expired (" + counts.expired + ")"]].map(function(item) {
          return (
            <button key={item[0]} className={"filter-tab " + (tabFilter === item[0] ? "active" : "")} onClick={function() { setTabFilter(item[0]); }}>{item[1]}</button>
          );
        })}
      </div>
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 64 }}>🏅</div>
          <div className="empty-title">No certifications found</div>
          <div className="empty-sub">Add your first certification to get started</div>
        </div>
      ) : (
        <div className="cert-grid">
          {filtered.map(function(c) {
            return <CertCard key={c.id} cert={c} onView={function() { setDetail(c); }} onDelete={function(id) { setCerts(function(prev) { return prev.filter(function(x) { return x.id !== id; }); }); }} />;
          })}
        </div>
      )}
      {showAdd && <AddCertModal onClose={function() { setShowAdd(false); }} onAdd={addCert} />}
      {detail && <DetailModal cert={detail} onClose={function() { setDetail(null); }} />}
    </div>
  );
}

function CertCard({ cert, onView, onDelete }) {
  const status = getStatus(cert);
  const days = daysRemaining(cert);
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="cert-card">
      <div className="cert-card-header">
        <div className="cert-icon"><span style={{ color: "#fff", fontSize: 18 }}>🏅</span></div>
        <div className="cert-card-info">
          <div className="cert-card-title" title={cert.title}>{cert.title}</div>
          <div className="cert-card-org">🏢 {cert.org}</div>
        </div>
        <StatusBadge status={status} />
        <div className="cert-menu-wrap">
          <button className="cert-menu" onClick={function() { setMenuOpen(function(o) { return !o; }); }}>⋮</button>
          {menuOpen && (
            <div className="dropdown" style={{ right: 0, top: "100%", minWidth: 140 }} onClick={function(e) { e.stopPropagation(); }}>
              <div className="dropdown-item" onClick={function() { onView(); setMenuOpen(false); }}>View Details</div>
              <div className="dropdown-item danger" onClick={function() { onDelete(cert.id); setMenuOpen(false); }}>Delete</div>
            </div>
          )}
        </div>
      </div>
      {cert.description && <div className="cert-desc">{cert.description}</div>}
      <div className="cert-meta">
        {cert.certNum && (
          <div className="cert-meta-row">
            <span className="cert-meta-label"># {cert.certNum}</span>
            {cert.category && <span className="cert-category-tag">{cert.category}</span>}
          </div>
        )}
        <div className="cert-meta-row">
          <span className="cert-meta-label">📅 Issued: {formatDateLong(cert.issueDate)}</span>
        </div>
        <div className="cert-meta-row">
          <span className="cert-meta-label" style={{ color: status === "expired" ? "var(--red)" : status === "expiring-soon" ? "var(--amber)" : "inherit" }}>
            📅 Expires: {formatDateLong(cert.expDate)}
          </span>
          <span className={"cert-meta-val " + (status === "expired" ? "red" : status === "expiring-soon" ? "amber" : "")}>
            {status === "expired" ? "Expired" : days > 365 ? "in " + Math.round(days / 30) + " months" : "in " + days + " days"}
          </span>
        </div>
      </div>
      <div className="cert-actions">
        <button className="btn-outline" onClick={onView}>View Details</button>
        {cert.credUrl && (
          <button className="btn-outline" style={{ flex: "0 0 auto", padding: "9px 14px" }} onClick={function() { window.open(cert.credUrl, "_blank"); }}>
            Verify ↗
          </button>
        )}
      </div>
    </div>
  );
}

function AddCertModal({ onClose, onAdd }) {
  const [form, setForm] = useState({ title: "", org: "", issueDate: "", expDate: "", certNum: "", category: "", credUrl: "", description: "" });
  const set = function(k, v) { setForm(function(f) { return Object.assign({}, f, { [k]: v }); }); };
  const handle = function() {
    if (!form.title || !form.org || !form.issueDate || !form.expDate) { alert("Please fill in Title, Organization, Issue Date and Expiration Date"); return; }
    onAdd(Object.assign({}, form, { certNum: form.certNum || "CERT-" + Date.now().toString().slice(-6) }));
  };
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={function(e) { e.stopPropagation(); }}>
        <div className="modal-header">
          <div>
            <div className="modal-title">Add New Certification</div>
            <div className="modal-sub">Enter the details of your new certification</div>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label2">Certification Title *</label>
            <input className="form-input2" placeholder="e.g., AWS Certified Solutions Architect" value={form.title} onChange={function(e) { set("title", e.target.value); }} />
          </div>
          <div className="form-field">
            <label className="form-label2">Issuing Organization *</label>
            <input className="form-input2" placeholder="e.g., Amazon Web Services" value={form.org} onChange={function(e) { set("org", e.target.value); }} />
          </div>
          <div className="form-field">
            <label className="form-label2">Issue Date *</label>
            <input className="form-input2" type="date" value={form.issueDate} onChange={function(e) { set("issueDate", e.target.value); }} />
          </div>
          <div className="form-field">
            <label className="form-label2">Expiration Date *</label>
            <input className="form-input2" type="date" value={form.expDate} onChange={function(e) { set("expDate", e.target.value); }} />
          </div>
          <div className="form-field">
            <label className="form-label2">Certificate Number</label>
            <input className="form-input2" placeholder="Auto-generated if left empty" value={form.certNum} onChange={function(e) { set("certNum", e.target.value); }} />
          </div>
          <div className="form-field">
            <label className="form-label2">Category</label>
            <select className="form-input2" value={form.category} onChange={function(e) { set("category", e.target.value); }}>
              <option value="">Select Category</option>
              {CATEGORIES.map(function(c) { return <option key={c}>{c}</option>; })}
            </select>
          </div>
          <div className="form-field full">
            <label className="form-label2">Credential URL</label>
            <input className="form-input2" placeholder="https://verify.example.com/..." value={form.credUrl} onChange={function(e) { set("credUrl", e.target.value); }} />
          </div>
          <div className="form-field full">
            <label className="form-label2">Description</label>
            <textarea className="form-input2" placeholder="Brief description of the certification..." value={form.description} onChange={function(e) { set("description", e.target.value); }} />
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>Cancel</button>
          <button className="btn-save" onClick={handle}>Add Certification</button>
        </div>
      </div>
    </div>
  );
}

function DetailModal({ cert, onClose }) {
  const status = getStatus(cert);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" onClick={function(e) { e.stopPropagation(); }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-title" style={{ marginBottom: 20 }}>Certification Details</div>
        <div className="detail-header">
          <div className="detail-icon"><span style={{ color: "#fff", fontSize: 28 }}>🏅</span></div>
          <div>
            <div className="detail-name">{cert.title}</div>
            <div className="detail-org">{cert.org}</div>
            <div className="detail-tags">
              {cert.category && <span className="cert-category-tag">{cert.category}</span>}
              {cert.verified && <span className="badge badge-active">✓ Verified</span>}
            </div>
          </div>
        </div>
        {cert.description && (
          <div className="detail-section">
            <div className="detail-label">Description</div>
            <div className="detail-value">{cert.description}</div>
          </div>
        )}
        <div className="detail-grid">
          <div><div className="detail-label">Certificate Number</div><div className="detail-value">{cert.certNum}</div></div>
          <div><div className="detail-label">Status</div><StatusBadge status={status} /></div>
          <div><div className="detail-label">Issue Date</div><div className="detail-value">{formatDate(cert.issueDate)}</div></div>
          <div><div className="detail-label">Expiration Date</div><div className="detail-value">{formatDate(cert.expDate)}</div></div>
        </div>
        {cert.credUrl && (
          <div className="detail-section">
            <div className="detail-label">Verification URL</div>
            <a href={cert.credUrl} target="_blank" rel="noreferrer" style={{ color: "var(--blue)", fontSize: 13, wordBreak: "break-all" }}>{cert.credUrl}</a>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminPanel({ certs, setCerts, renewals, setRenewals }) {
  const [tab, setTab] = useState("renewals");
  const [reviewItem, setReviewItem] = useState(null);

  const pending = renewals.filter(function(r) { return r.status === "pending"; });
  const processed = renewals.filter(function(r) { return r.status !== "pending"; });

  const handleApprove = function(renewal, newExpDate) {
    setCerts(function(prev) { return prev.map(function(c) { return c.id === renewal.certId ? Object.assign({}, c, { expDate: newExpDate }) : c; }); });
    setRenewals(function(prev) { return prev.map(function(r) { return r.id === renewal.id ? Object.assign({}, r, { status: "approved", newExpDate: newExpDate }) : r; }); });
    setReviewItem(null);
  };
  const handleReject = function(renewal) {
    setRenewals(function(prev) { return prev.map(function(r) { return r.id === renewal.id ? Object.assign({}, r, { status: "rejected" }) : r; }); });
    setReviewItem(null);
  };

  const usersWithStats = DEMO_USERS.map(function(u) {
    return Object.assign({}, u, {
      total: certs.filter(function(c) { return c.userId === u.id; }).length,
      active: certs.filter(function(c) { return c.userId === u.id && getStatus(c) === "active"; }).length,
      expiring: certs.filter(function(c) { return c.userId === u.id && getStatus(c) === "expiring-soon"; }).length,
    });
  });

  return (
    <div className="page">
      <div className="admin-header">
        <div className="admin-icon"><span style={{ color: "#fff", fontSize: 28 }}>🛡</span></div>
        <div>
          <div className="admin-title">Admin Panel</div>
          <div className="admin-sub">Manage certifications, users, and renewal requests</div>
        </div>
      </div>
      <div className="admin-stats">
        <StatCard label="Total Users" value={DEMO_USERS.length} iconClass="si-blue" icon="👥" />
        <StatCard label="Total Certs" value={certs.length} iconClass="si-blue" icon="🏅" />
        <StatCard label="Active" value={certs.filter(function(c) { return getStatus(c) === "active"; }).length} iconClass="si-green" icon="✓" valClass="green" />
        <StatCard label="Expiring Soon" value={certs.filter(function(c) { return getStatus(c) === "expiring-soon"; }).length} iconClass="si-amber" icon="⚠" valClass="amber" />
        <StatCard label="Pending" value={pending.length} iconClass="si-purple" icon="⏰" valClass="purple" />
      </div>
      <div className="admin-tabs">
        <button className={"admin-tab " + (tab === "renewals" ? "active" : "")} onClick={function() { setTab("renewals"); }}>Renewal Requests ({pending.length})</button>
        <button className={"admin-tab " + (tab === "certs" ? "active" : "")} onClick={function() { setTab("certs"); }}>All Certifications ({certs.length})</button>
        <button className={"admin-tab " + (tab === "users" ? "active" : "")} onClick={function() { setTab("users"); }}>Users ({DEMO_USERS.length})</button>
      </div>

      {tab === "renewals" && (
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="section-title">Pending Renewal Requests</div>
            <div className="section-sub">Review and approve certification renewals</div>
            {pending.length === 0 ? (
              <div style={{ color: "var(--text2)", fontSize: 14, padding: "20px 0" }}>No pending requests.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>User</th><th>Certification</th><th>Request Date</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {pending.map(function(r) {
                      return (
                        <tr key={r.id}>
                          <td>{r.userName}</td>
                          <td><div style={{ fontWeight: 600 }}>{r.certTitle}</div><div style={{ fontSize: 12, color: "var(--text2)" }}>{r.org}</div></td>
                          <td>{formatDateLong(r.requestDate)}</td>
                          <td><StatusBadge status="pending" /></td>
                          <td><button className="btn-review" onClick={function() { setReviewItem(r); }}>Review</button></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="card">
            <div className="section-title">Processed Requests</div>
            <div className="section-sub">Recently approved or rejected renewals</div>
            <div className="table-wrap">
              <table>
                <thead><tr><th>User</th><th>Certification</th><th>Request Date</th><th>Status</th><th>New Expiration</th></tr></thead>
                <tbody>
                  {processed.map(function(r) {
                    return (
                      <tr key={r.id}>
                        <td>{r.userName}</td>
                        <td><div style={{ fontWeight: 600 }}>{r.certTitle}</div><div style={{ fontSize: 12, color: "var(--text2)" }}>{r.org}</div></td>
                        <td>{formatDateLong(r.requestDate)}</td>
                        <td><StatusBadge status={r.status} /></td>
                        <td>{r.newExpDate || "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "certs" && (
        <div className="card">
          <div className="section-title">All Certifications</div>
          <div className="section-sub">View and manage all certifications in the system</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>User</th><th>Certification</th><th>Issue Date</th><th>Expiration</th><th>Status</th><th>Verified</th></tr></thead>
              <tbody>
                {certs.map(function(c) {
                  const owner = DEMO_USERS.find(function(u) { return u.id === c.userId; });
                  return (
                    <tr key={c.id}>
                      <td>{owner ? owner.name : c.userId}</td>
                      <td><div style={{ fontWeight: 600 }}>{c.title}</div><div style={{ fontSize: 12, color: "var(--text2)" }}>{c.org}</div></td>
                      <td>{formatDateLong(c.issueDate)}</td>
                      <td>{formatDateLong(c.expDate)}</td>
                      <td><StatusBadge status={getStatus(c)} /></td>
                      <td>{c.verified ? <span className="badge badge-active">✓ Verified</span> : <span style={{ color: "var(--text3)" }}>—</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div className="card">
          <div className="section-title">User Management</div>
          <div className="section-sub">View all platform users and their certification counts</div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Total Certifications</th><th>Active</th><th>Expiring Soon</th></tr></thead>
              <tbody>
                {usersWithStats.map(function(u) {
                  return (
                    <tr key={u.id}>
                      <td><div className="user-name">{u.name}</div></td>
                      <td><div style={{ fontSize: 12, color: "var(--text2)" }}>{u.email}</div></td>
                      <td><span className="role-badge">{u.role}</span></td>
                      <td>{u.total}</td>
                      <td><span className={"num-badge " + (u.active > 0 ? "num-green" : "num-gray")}>{u.active}</span></td>
                      <td>{u.expiring > 0 ? <span className="num-badge num-amber">{u.expiring}</span> : null}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {reviewItem && (
        <ReviewModal
          renewal={reviewItem}
          cert={certs.find(function(c) { return c.id === reviewItem.certId; })}
          onApprove={handleApprove}
          onReject={handleReject}
          onClose={function() { setReviewItem(null); }}
        />
      )}
    </div>
  );
}

function ReviewModal({ renewal, onApprove, onReject, onClose }) {
  const [newExp, setNewExp] = useState("");
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 480 }} onClick={function(e) { e.stopPropagation(); }}>
        <div className="modal-header">
          <div><div className="modal-title">Review Renewal Request</div></div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="review-cert">
          <div className="review-cert-title">{renewal.certTitle}</div>
          <div className="review-cert-org">{renewal.org}</div>
          <div className="review-user">Requested by: {renewal.userName} on {formatDateLong(renewal.requestDate)}</div>
        </div>
        <div className="new-exp-field">
          <label className="form-label2" style={{ display: "block", marginBottom: 6 }}>New Expiration Date</label>
          <input className="form-input2" type="date" value={newExp} onChange={function(e) { setNewExp(e.target.value); }} />
        </div>
        <div className="review-actions">
          <button className="btn-approve" onClick={function() { if (!newExp) { alert("Please select a new expiration date"); return; } onApprove(renewal, newExp); }}>Approve</button>
          <button className="btn-reject" onClick={function() { onReject(renewal); }}>Reject</button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [certs, setCerts] = useState(INITIAL_CERTS);
  const [renewals, setRenewals] = useState(INITIAL_RENEWALS);
  const [page, setPage] = useState("dashboard");

  if (!currentUser) {
    return (
      <>
        <style>{styles}</style>
        <LoginPage onLogin={setCurrentUser} />
      </>
    );
  }

  const userCerts = currentUser.role === "admin" ? certs : certs.filter(function(c) { return c.userId === currentUser.id; });

  return (
    <>
      <style>{styles}</style>
      <Nav user={currentUser} page={page} setPage={setPage} onLogout={function() { setCurrentUser(null); setPage("dashboard"); }} />
      {page === "dashboard" && <Dashboard user={currentUser} certs={userCerts} setPage={setPage} />}
      {page === "certifications" && <Certifications user={currentUser} certs={userCerts} setCerts={setCerts} />}
      {page === "admin" && currentUser.role === "admin" && <AdminPanel certs={certs} setCerts={setCerts} renewals={renewals} setRenewals={setRenewals} />}
    </>
  );
}
