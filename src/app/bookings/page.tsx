"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Calendar, MapPin, Clock } from "lucide-react";
import {
  PageHeader,
  Card,
  Button,
  StatusBadge,
  Modal,
  Input,
  Select,
  Textarea,
} from "@/components/ui";
import {
  formatDateTime,
  formatTime,
  getRelativeBookingLabel,
  BOOKING_TYPES,
} from "@/lib/utils";

interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  company: string | null;
}

interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  company: string | null;
}

interface Booking {
  id: string;
  title: string;
  type: string;
  scheduledAt: string;
  duration: number;
  location: string;
  status: string;
  notes: string | null;
  assignedTo: string | null;
  customer: Customer | null;
  lead: Lead | null;
}

const emptyForm = {
  title: "",
  type: "coaching",
  customerId: "",
  leadId: "",
  scheduledAt: "",
  duration: "60",
  location: "online",
  status: "scheduled",
  notes: "",
  assignedTo: "Zoh Mashabane",
};

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [view, setView] = useState<"upcoming" | "all">("upcoming");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Booking | null>(null);
  const [form, setForm] = useState(emptyForm);

  const fetchData = () => {
    const url =
      view === "upcoming"
        ? "/api/bookings?upcoming=true"
        : statusFilter
          ? `/api/bookings?status=${statusFilter}`
          : "/api/bookings";

    Promise.all([
      fetch(url).then((r) => r.json()),
      fetch("/api/customers").then((r) => r.json()),
      fetch("/api/leads").then((r) => r.json()),
    ]).then(([bookingsData, customersData, leadsData]) => {
      setBookings(bookingsData);
      setCustomers(customersData);
      setLeads(leadsData);
      setLoading(false);
    });
  };

  useEffect(() => {
    setLoading(true);
    fetchData();
  }, [statusFilter, view]);

  const filtered = bookings.filter((b) => {
    const q = search.toLowerCase();
    const clientName = b.customer
      ? b.customer.company || `${b.customer.firstName} ${b.customer.lastName}`
      : b.lead
        ? b.lead.company || `${b.lead.firstName} ${b.lead.lastName}`
        : "";
    return (
      b.title.toLowerCase().includes(q) ||
      clientName.toLowerCase().includes(q) ||
      b.type.toLowerCase().includes(q)
    );
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (booking: Booking) => {
    setEditing(booking);
    const scheduled = new Date(booking.scheduledAt);
    const local = new Date(scheduled.getTime() - scheduled.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    setForm({
      title: booking.title,
      type: booking.type,
      customerId: booking.customer?.id || "",
      leadId: booking.lead?.id || "",
      scheduledAt: local,
      duration: String(booking.duration),
      location: booking.location,
      status: booking.status,
      notes: booking.notes || "",
      assignedTo: booking.assignedTo || "Zoh Mashabane",
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      customerId: form.customerId || null,
      leadId: form.leadId || null,
    };
    const url = editing ? `/api/bookings/${editing.id}` : "/api/bookings";
    const method = editing ? "PUT" : "POST";
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setModalOpen(false);
    fetchData();
  };

  const updateStatus = async (id: string, status: string) => {
    await fetch(`/api/bookings/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    fetchData();
  };

  const getClientName = (booking: Booking) => {
    if (booking.customer) {
      return (
        booking.customer.company ||
        `${booking.customer.firstName} ${booking.customer.lastName}`
      );
    }
    if (booking.lead) {
      return booking.lead.company || `${booking.lead.firstName} ${booking.lead.lastName}`;
    }
    return "No client assigned";
  };

  const getTypeLabel = (type: string) =>
    BOOKING_TYPES.find((t) => t.value === type)?.label || type;

  return (
    <div>
      <PageHeader
        title="Bookings"
        description="Schedule coaching sessions, training workshops, and client consultations"
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            New Booking
          </Button>
        }
      />

      <Card className="mb-6 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search bookings..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a2744]"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={view === "upcoming" ? "primary" : "ghost"}
              size="sm"
              onClick={() => setView("upcoming")}
            >
              Upcoming
            </Button>
            <Button
              variant={view === "all" ? "primary" : "ghost"}
              size="sm"
              onClick={() => setView("all")}
            >
              All
            </Button>
          </div>
          {view === "all" && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white"
            >
              <option value="">All Statuses</option>
              <option value="scheduled">Scheduled</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
              <option value="no_show">No Show</option>
            </select>
          )}
        </div>
      </Card>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#1a2744]" />
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-lg font-medium text-gray-900">No bookings found</p>
          <p className="text-gray-500 mt-1">Create a new booking to get started</p>
          <Button className="mt-4" onClick={openCreate}>
            <Plus className="h-4 w-4 mr-2" />
            New Booking
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filtered.map((booking) => {
            const relative = getRelativeBookingLabel(booking.scheduledAt);
            const isToday = relative === "Today";
            const isTomorrow = relative === "Tomorrow";

            return (
              <Card
                key={booking.id}
                className={`p-6 hover:shadow-md transition-shadow ${
                  isToday ? "border-[#c9a227] border-2" : isTomorrow ? "border-blue-200" : ""
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex gap-4">
                    <div
                      className={`flex-shrink-0 w-16 h-16 rounded-xl flex flex-col items-center justify-center ${
                        isToday
                          ? "bg-[#c9a227] text-[#1a2744]"
                          : "bg-[#1a2744] text-white"
                      }`}
                    >
                      <span className="text-xs font-medium uppercase">
                        {new Date(booking.scheduledAt).toLocaleDateString("en-ZA", {
                          month: "short",
                        })}
                      </span>
                      <span className="text-xl font-bold">
                        {new Date(booking.scheduledAt).getDate()}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-gray-900">{booking.title}</h3>
                        {(isToday || isTomorrow) && (
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                              isToday
                                ? "bg-[#c9a227] text-[#1a2744]"
                                : "bg-blue-100 text-blue-800"
                            }`}
                          >
                            {relative}
                          </span>
                        )}
                        <StatusBadge status={booking.status} type="booking" />
                      </div>
                      <p className="text-sm text-[#c9a227] font-medium mt-0.5">
                        {getTypeLabel(booking.type)} · {getClientName(booking)}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {formatTime(booking.scheduledAt)} ({booking.duration} min)
                        </span>
                        <span className="flex items-center gap-1 capitalize">
                          <MapPin className="h-3.5 w-3.5" />
                          {booking.location.replace("_", " ")}
                        </span>
                        <span>{formatDateTime(booking.scheduledAt)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {booking.status === "scheduled" && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => updateStatus(booking.id, "confirmed")}
                      >
                        Confirm
                      </Button>
                    )}
                    {booking.status === "confirmed" && (
                      <Button
                        variant="primary"
                        size="sm"
                        onClick={() => updateStatus(booking.id, "completed")}
                      >
                        Complete
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => openEdit(booking)}>
                      Edit
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Booking" : "New Booking"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Title"
            required
            placeholder="e.g. Executive Coaching Session"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <Select
            label="Type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            options={BOOKING_TYPES}
          />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Customer"
              value={form.customerId}
              onChange={(e) => setForm({ ...form, customerId: e.target.value, leadId: "" })}
              options={[
                { value: "", label: "Select customer..." },
                ...customers.map((c) => ({
                  value: c.id,
                  label: c.company || `${c.firstName} ${c.lastName}`,
                })),
              ]}
            />
            <Select
              label="Or Lead"
              value={form.leadId}
              onChange={(e) => setForm({ ...form, leadId: e.target.value, customerId: "" })}
              options={[
                { value: "", label: "Select lead..." },
                ...leads.map((l) => ({
                  value: l.id,
                  label: l.company || `${l.firstName} ${l.lastName}`,
                })),
              ]}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Date & Time"
              type="datetime-local"
              required
              value={form.scheduledAt}
              onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
            />
            <Input
              label="Duration (minutes)"
              type="number"
              min={15}
              step={15}
              value={form.duration}
              onChange={(e) => setForm({ ...form, duration: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              options={[
                { value: "online", label: "Online (Zoom/Teams)" },
                { value: "office", label: "RZD Office" },
                { value: "client_site", label: "Client Site" },
                { value: "venue", label: "External Venue" },
              ]}
            />
            <Select
              label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              options={[
                { value: "scheduled", label: "Scheduled" },
                { value: "confirmed", label: "Confirmed" },
                { value: "completed", label: "Completed" },
                { value: "cancelled", label: "Cancelled" },
                { value: "no_show", label: "No Show" },
              ]}
            />
          </div>
          <Textarea
            label="Notes"
            rows={3}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="ghost" type="button" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? "Update" : "Create"} Booking</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
