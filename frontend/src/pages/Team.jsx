import { useAuth } from "@/context/AuthContext";
import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Trophy, Medal, Award, Plus, Loader2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import api from "@/lib/api";
import { Avatar } from "@/components/InitialsAvatar";
import { ListSkeleton } from "@/components/Skeletons";
import { formatINR } from "@/lib/constants";
import { formatApiErrorDetail } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TransferLeadsDialog } from "@/components/TransferLeadsDialog";


const RANK = [
  { icon: Trophy, color: "text-amber-500 bg-amber-50" },
  { icon: Medal, color: "text-slate-400 bg-slate-100" },
  { icon: Award, color: "text-orange-500 bg-orange-50" },
];


function AddTeamMemberModal({ onSuccess }) {
  const { user: me } = useAuth();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("sales");
  const [location, setLocation] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [leaderId, setLeaderId] = useState("");
  const { data: teamList = [] } = useQuery({ queryKey: ["team"], queryFn: async () => (await api.get("/team")).data });
  const leaders = teamList.filter((t) => t.active !== false);

  const queryClient = useQueryClient();

  const addMut = useMutation({
    mutationFn: async (data) => (await api.post("/team", data)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      setOpen(false);
      setName("");
      setPhone("");
      setEmail("");
      setPassword("");
      setRole("sales");
      setLocation("");
      setJoiningDate("");
      if (onSuccess) onSuccess();
    },
    onError: (e) => toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Failed to add member"),
  });

  const onSubmit = (e) => {
    e.preventDefault();
    if (!location) return toast.error("Please select a location");
    addMut.mutate({ name, phone, email, password, role, location, joining_date: joiningDate, leader_id: leaderId });
  };

  if (!["admin", "team_leader"].includes(me?.role)) return null;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-xl font-medium shadow-sm">
          <Plus className="mr-2 h-4 w-4" /> Add Team Member
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-[560px] max-h-[90vh] overflow-y-auto rounded-2xl border-0 p-0 shadow-2xl">
        <div className="bg-slate-900 px-6 py-4 rounded-t-2xl">
          <DialogTitle className="text-xl font-display font-bold text-white tracking-tight">Add Team Member</DialogTitle>
          <p className="text-sm text-slate-300 mt-1">Configure access for a new staff member.</p>
        </div>
        
        <form onSubmit={onSubmit} className="p-6 space-y-5">
          <div className="space-y-4">
            <div>
              <Label className="text-slate-700 font-semibold mb-1.5 block">Full Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} placeholder="John Doe" className="rounded-xl border-slate-200" required />
            </div>
            <div>
              <Label className="text-slate-700 font-semibold mb-1.5 block">Phone / Username</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="+91 99999 99999" className="rounded-xl border-slate-200" required />
              <p className="text-xs text-slate-500 mt-1">They will use this to log in.</p>
            </div>
            <div>
              <Label className="text-slate-700 font-semibold mb-1.5 block">Email <span className="text-slate-400 font-normal">(Optional)</span></Label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="john@company.com" className="rounded-xl border-slate-200" />
            </div>
            <div className="grid grid-cols-1 gap-4 m425:grid-cols-2">
              <div>
                <Label className="text-slate-700 font-semibold mb-1.5 block">Location</Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger className="rounded-xl border-slate-200 bg-white">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    <SelectItem value="Bangalore" className="rounded-lg">Bangalore</SelectItem>
                    <SelectItem value="Coimbatore" className="rounded-lg">Coimbatore</SelectItem>
                    <SelectItem value="Chennai" className="rounded-lg">Chennai</SelectItem>
                    <SelectItem value="Tirupur" className="rounded-lg">Tirupur</SelectItem>
                  </SelectContent>
                </Select>
                {location && <p className="mt-1.5 text-xs font-medium text-violet-600">State: {location === "Bangalore" ? "Karnataka" : "Tamil Nadu"}</p>}
              </div>
              <div>
                <Label className="text-slate-700 font-semibold mb-1.5 block">Joining Date</Label>
                <Input type="date" value={joiningDate} onChange={e => setJoiningDate(e.target.value)} className="rounded-xl border-slate-200" required />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-4 m425:grid-cols-2">
              <div>
                <Label className="text-slate-700 font-semibold mb-1.5 block">Role</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="rounded-xl border-slate-200 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    <SelectItem value="sales" className="rounded-lg">Sales Exec</SelectItem>
                    <SelectItem value="team_leader" className="rounded-lg">Team Leader</SelectItem>
                  <SelectItem value="admin_staff" className="rounded-lg">Admin + Staff</SelectItem>
                    {me?.role === "admin" && <SelectItem value="admin" className="rounded-lg">Admin</SelectItem>}
                  </SelectContent>
                </Select>
              </div>
              {(
              <div>
                <Label className="text-slate-700 font-semibold mb-1.5 block">Team Leader</Label>
                <Select value={leaderId || "none"} onValueChange={(v) => setLeaderId(v === "none" ? "" : v)}>
                  <SelectTrigger className="rounded-xl border-slate-200 bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    <SelectItem value="none" className="rounded-lg">No team</SelectItem>
                    {leaders.map((l) => <SelectItem key={l.id} value={l.id} className="rounded-lg">{l.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              )}
              <div>
                <Label className="text-slate-700 font-semibold mb-1.5 block">Password</Label>
                <div className="relative">
                  <Input type={showPassword ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" className="rounded-xl border-slate-200 pr-10" required />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div className="pt-2 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setOpen(false)} className="rounded-xl">Cancel</Button>
            <Button type="submit" disabled={addMut.isPending} className="rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-md">
              {addMut.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Member
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}


function ViewStaffModal({ staff, open, setOpen, onDelete, onUpdate, onTransfer, onToggleActive }) {
  const { user: me } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showNewPw, setShowNewPw] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("sales");
  const [location, setLocation] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [leaderId, setLeaderId] = useState("");
  const { data: teamList = [] } = useQuery({ queryKey: ["team"], queryFn: async () => (await api.get("/team")).data });
  const leaders = teamList.filter((t) => t.active !== false && t.id !== staff?.id);

  React.useEffect(() => {
    if (staff && open && !isEditing) {
      setName(staff.name);
      setPhone(staff.phone || "");
      setEmail(staff.email || "");
      setRole(staff.role);
      setLocation(staff.location || "");
      setJoiningDate(staff.joining_date || "");
      setLeaderId(staff.leader_id || "");
      setNewPassword("");
    }
  }, [staff, open, isEditing]);

  if (!staff) return null;

  const handleSave = (e) => {
    e.preventDefault();
    onUpdate(staff.id, { name, phone, email, role, location, joining_date: joiningDate, leader_id: leaderId, ...(newPassword.trim() ? { password: newPassword.trim() } : {}) }, () => {
      setIsEditing(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={(val) => { setOpen(val); if(!val) setIsEditing(false); }}>
      <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-[560px] max-h-[90vh] overflow-y-auto rounded-2xl border-0 p-0 shadow-2xl">
        <div className="bg-slate-900 px-6 py-6 rounded-t-2xl flex items-center gap-4">
          <Avatar name={staff.name} size={64} />
          <div>
            <DialogTitle className="text-xl font-display font-bold text-white tracking-tight">{staff.name}</DialogTitle>
            <p className="text-sm text-slate-300 mt-0.5 capitalize">{staff.role.replace("_", " ")}</p>
          </div>
        </div>
        
        {isEditing ? (
          <form onSubmit={handleSave} className="p-6 space-y-4">
            <div>
              <Label className="text-slate-700 font-semibold mb-1.5 block">Full Name</Label>
              <Input value={name} onChange={e => setName(e.target.value)} className="rounded-xl border-slate-200" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label className="text-slate-700 font-semibold mb-1.5 block">Phone / Username</Label>
              <Input value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} className="rounded-xl border-slate-200" />
            </div>
            <div>
              <Label className="text-slate-700 font-semibold mb-1.5 block">Email</Label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)} className="rounded-xl border-slate-200" />
            </div>
            </div>
            <div className="grid grid-cols-1 gap-4 m425:grid-cols-2">
              <div>
                <Label className="text-slate-700 font-semibold mb-1.5 block">Location</Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger className="rounded-xl border-slate-200 bg-white"><SelectValue placeholder="Select location" /></SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    {["Bangalore", "Coimbatore", "Chennai", "Tirupur"].map(l => <SelectItem key={l} value={l} className="rounded-lg">{l}</SelectItem>)}
                  </SelectContent>
                </Select>
                {location && <p className="mt-1.5 text-xs font-medium text-violet-600">State: {location === "Bangalore" ? "Karnataka" : "Tamil Nadu"}</p>}
              </div>
              <div>
                <Label className="text-slate-700 font-semibold mb-1.5 block">Joining Date</Label>
                <Input type="date" value={joiningDate} onChange={e => setJoiningDate(e.target.value)} className="rounded-xl border-slate-200" />
              </div>
            </div>
            <div>
              <Label className="text-slate-700 font-semibold mb-1.5 block">Role</Label>
              <Select value={role} onValueChange={setRole}>
                <SelectTrigger className="rounded-xl border-slate-200 bg-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-200">
                  <SelectItem value="sales" className="rounded-lg">Sales Exec</SelectItem>
                  <SelectItem value="team_leader" className="rounded-lg">Team Leader</SelectItem>
                  <SelectItem value="admin_staff" className="rounded-lg">Admin + Staff</SelectItem>
                  {me?.role === "admin" && <SelectItem value="admin" className="rounded-lg">Admin</SelectItem>}
                </SelectContent>
              </Select>
            </div>
              {(
              <div>
                <Label className="text-slate-700 font-semibold mb-1.5 block">Team Leader</Label>
                <Select value={leaderId || "none"} onValueChange={(v) => setLeaderId(v === "none" ? "" : v)}>
                  <SelectTrigger className="rounded-xl border-slate-200 bg-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-xl border-slate-200">
                    <SelectItem value="none" className="rounded-lg">No team</SelectItem>
                    {leaders.map((l) => <SelectItem key={l.id} value={l.id} className="rounded-lg">{l.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              )}
            <div>
              <Label className="text-slate-700 font-semibold mb-1.5 block">Reset Password <span className="font-normal text-slate-400">(leave blank to keep)</span></Label>
              <div className="relative">
                <Input type={showNewPw ? "text" : "password"} value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="New password" autoComplete="new-password" className="rounded-xl border-slate-200 pr-10" />
                <button type="button" onClick={() => setShowNewPw(!showNewPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="pt-2 flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setIsEditing(false)} className="rounded-xl">Cancel</Button>
              <Button type="submit" className="rounded-xl bg-violet-600 hover:bg-violet-700 text-white shadow-md">
                Save Changes
              </Button>
            </div>
          </form>
        ) : (
          <div className="p-6 space-y-6">
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Phone / Username</span>
                <span className="text-slate-900 font-bold">{staff.phone || "N/A"}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-500 font-medium">Email</span>
                <span className="text-slate-900 font-bold">{staff.email || "N/A"}</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 gap-3 m425:grid-cols-2">
              <Stat value={staff.leads} label="Total Leads" />
              <Stat value={staff.converted} label="Converted" accent />
            </div>
            
            <div className="pt-4 border-t border-slate-100 flex flex-wrap justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => onTransfer(staff)} className="rounded-xl">Transfer Leads</Button>
              <Button type="button" variant="outline" onClick={() => onToggleActive(staff)} className="rounded-xl">{staff.active === false ? "Activate" : "Deactivate"}</Button>
              <Button type="button" variant="outline" onClick={() => setIsEditing(true)} className="rounded-xl">Edit</Button>
              <Button type="button" variant="destructive" onClick={() => onDelete(staff.id)} className="rounded-xl bg-red-600 hover:bg-red-700 shadow-sm">
                Delete Member
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function CreateTeamModal() {
  const queryClient = useQueryClient();
  const { data: teamList = [] } = useQuery({ queryKey: ["team"], queryFn: async () => (await api.get("/team")).data });
  const staff = teamList.filter((t, i, arr) => t.active !== false && arr.findIndex((x) => x.id === t.id) === i);
  const [open, setOpen] = useState(false);
  const [leaderId, setLeaderId] = useState("");
  const [members, setMembers] = useState([]);
  const [saving, setSaving] = useState(false);
  const pickLeader = (v) => { setLeaderId(v); setMembers(staff.filter((x) => x.leader_id === v).map((x) => x.id)); };
  const toggle = (id) => setMembers((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id]));
  const save = async () => {
    if (!leaderId || members.length === 0) return toast.error("Pick a leader and at least one member");
    setSaving(true);
    try {
      const old = staff.filter((x) => x.leader_id === leaderId && !members.includes(x.id)).map((x) => [x, ""]);
      for (const [m, lid] of [...members.map((id) => [staff.find((x) => x.id === id), leaderId]), ...old]) {
        await api.put(`/team/${m.id}`, { name: m.name, phone: m.phone, email: m.email, role: m.role, location: m.location, joining_date: m.joining_date, leader_id: lid });
      }
      toast.success("Team saved ✓");
      queryClient.invalidateQueries({ queryKey: ["team"] });
      setOpen(false); setLeaderId(""); setMembers([]);
    } catch (e) { toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Could not save team"); }
    setSaving(false);
  };
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button data-testid="create-team-btn" className="rounded-xl border border-primary px-5 py-2.5 font-semibold text-primary hover:bg-primary/5">Create Team</button>
      </DialogTrigger>
      <DialogContent className="w-[calc(100vw-2rem)] sm:max-w-[480px] max-h-[90vh] overflow-y-auto rounded-2xl p-6">
        <DialogTitle className="text-xl font-display font-bold text-slate-900">Create Team</DialogTitle>
        <div className="space-y-4 mt-2">
          <div>
            <Label className="text-slate-700 font-semibold mb-1.5 block">Team Leader</Label>
            <Select value={leaderId || undefined} onValueChange={pickLeader}>
              <SelectTrigger className="rounded-xl border-slate-200 bg-white"><SelectValue placeholder="Select leader" /></SelectTrigger>
              <SelectContent className="rounded-xl border-slate-200">
                {staff.map((l) => <SelectItem key={l.id} value={l.id} className="rounded-lg">{l.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {leaderId && (
            <div>
              <Label className="text-slate-700 font-semibold mb-1.5 block">Members</Label>
              <div className="space-y-1.5">
                {staff.filter((x) => x.id !== leaderId).map((x) => (
                  <label key={x.id} className="flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2 cursor-pointer hover:bg-slate-50">
                    <input type="checkbox" checked={members.includes(x.id)} onChange={() => toggle(x.id)} className="h-4 w-4 accent-violet-600" />
                    <span className="text-sm text-slate-800">{x.name}</span>
                    <span className="ml-auto text-xs capitalize text-slate-400">{x.role.replace("_", " ")}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
          <button onClick={save} disabled={saving} className="w-full rounded-xl bg-primary py-2.5 font-semibold text-white disabled:opacity-60">{saving ? "Saving..." : "Save Team"}</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function Team() {
  const { data = [], isLoading } = useQuery({ queryKey: ["team"], queryFn: async () => (await api.get("/team")).data });
  const queryClient = useQueryClient();
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [transferStaff, setTransferStaff] = useState(null);
  const activeMut = useMutation({
    mutationFn: async ({ id, active }) => (await api.put(`/team/${id}/active`, { active })).data,
    onSuccess: (_d, v) => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setSelectedStaff(null);
      toast.success(v.active ? "Staff activated ✓" : "Staff deactivated ✓");
    },
    onError: (e) => toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Failed"),
  });
  const handleToggleActive = (s) => {
    const activate = s.active === false;
    if (activate || window.confirm(`Deactivate ${s.name}? They will not be able to log in.`)) activeMut.mutate({ id: s.id, active: activate });
  };

  const deleteMut = useMutation({
    mutationFn: async (id) => await api.delete(`/team/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["team"] });
      setSelectedStaff(null);
    },
    onError: (e) => toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Could not delete")
  });

  const updateMut = useMutation({
    mutationFn: async ({ id, data }) => await api.put(`/team/${id}`, data),
    onSuccess: () => {
      toast.success("Saved ✓");
      queryClient.invalidateQueries({ queryKey: ["team"] });
      setSelectedStaff(null);
    },
    onError: (e) => toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Could not save")
  });

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to permanently delete this team member?")) {
      deleteMut.mutate(id);
    }
  };
  
  const handleUpdate = (id, data, onSuccess) => {
    updateMut.mutate({ id, data }, { onSuccess });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight text-slate-900">Team Performance</h1>
          <p className="mt-1 text-slate-500">How your sales team is performing</p>
        </div>
        <div className="flex flex-wrap gap-2"><CreateTeamModal /><AddTeamMemberModal /></div>
      </div>

      {isLoading ? <ListSkeleton count={4} /> : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 d1440:grid-cols-4">
          {data.filter((m, idx, arr) => arr.findIndex(x => (x.id || x.email || x.phone) === (m.id || m.email || m.phone)) === idx).map((m, i) => {
            const rank = (m.value || 0) > 0 ? RANK[i] : null;
            return (
              <motion.div key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.05, 0.3) }}
                data-testid={`team-card-${m.id}`}
                className="rounded-2xl border border-slate-200/60 bg-white p-5 card-lift cursor-pointer hover:border-violet-300 transition-colors" onClick={() => setSelectedStaff(m)}>
                <div className="flex items-center gap-3">
                  <Avatar name={m.name} size={48} />
                  <div className="flex-1">
                    <div className="font-display font-bold text-slate-900">{m.name}{m.active === false && <span className="ml-2 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold uppercase text-red-600">Inactive</span>}</div>
                    <div className="text-xs capitalize text-slate-400">{m.role}</div>
                  </div>
                  {rank && <div className={cn("flex h-8 w-8 items-center justify-center rounded-full", rank.color)}><rank.icon className="h-4 w-4" /></div>}
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                  <Stat value={m.leads} label="Leads" />
                  <Stat value={m.contacted} label="Contacted" />
                  <Stat value={m.converted} label="Won" accent />
                </div>

                <div className="mt-5">
                  <div className="mb-1.5 flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-500">Conversion</span>
                    <span className="font-display font-bold text-slate-900">{m.conversion_rate}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500"
                      initial={{ width: 0 }} animate={{ width: `${m.conversion_rate}%` }} transition={{ duration: 0.8, delay: 0.2 }} />
                  </div>
                </div>

                {m.value > 0 && (
                  <div className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-center">
                    <span className="font-display text-lg font-bold text-emerald-700">{formatINR(m.value)}</span>
                    <span className="ml-1 text-xs text-emerald-600/70">revenue</span>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
      
      {!isLoading && data.some((m) => m.role === "team_leader" || data.some((x) => x.leader_id === m.id)) && (
        <div className="space-y-3">
          <h2 className="font-display text-xl font-bold text-slate-900">Teams</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.filter((m, i, arr) => arr.findIndex((x) => x.id === m.id) === i && (m.role === "team_leader" || data.some((x) => x.leader_id === m.id))).map((tl) => {
              const members = data.filter((m) => m.leader_id === tl.id);
              const all = [tl, ...members];
              const leads = all.reduce((n, m) => n + (m.leads || 0), 0);
              const won = all.reduce((n, m) => n + (m.converted || 0), 0);
              const rate = leads ? Math.round((won * 100) / leads) : 0;
              return (
                <div key={`team-${tl.id}`} data-testid={`team-group-${tl.id}`} className="rounded-2xl border border-slate-200/60 bg-white p-5">
                  <div className="flex items-center gap-3">
                    <Avatar name={tl.name} size={40} />
                    <div className="flex-1">
                      <div className="font-display font-bold text-slate-900">{tl.name}'s Team</div>
                      <div className="text-xs text-slate-400">{members.length} member{members.length === 1 ? "" : "s"}</div>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    <Stat value={leads} label="Team Leads" />
                    <Stat value={won} label="Converted" accent />
                    <Stat value={`${rate}%`} label="Rate" />
                  </div>
                  {members.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {members.map((m) => <span key={m.id} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{m.name}</span>)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      <ViewStaffModal staff={selectedStaff} open={!!selectedStaff} setOpen={(v) => {if (!v) setSelectedStaff(null)}} onDelete={handleDelete} onUpdate={handleUpdate}
        onTransfer={(s) => { setSelectedStaff(null); setTransferStaff(s); }} onToggleActive={handleToggleActive} />
      <TransferLeadsDialog staff={transferStaff} open={!!transferStaff} onOpenChange={(v) => { if (!v) setTransferStaff(null); }} />
    </div>
  );
}

function Stat({ value, label, accent }) {
  return (
    <div className={cn("rounded-xl py-2.5", accent ? "bg-emerald-50" : "bg-slate-50")}>
      <div className={cn("font-display text-xl font-extrabold", accent ? "text-emerald-600" : "text-slate-900")}>{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-slate-400">{label}</div>
    </div>
  );
}
