import { useCallback, useEffect, useState } from 'react';
import {
  Car,
  CheckCircle2,
  Layers,
  Mail,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Footer } from '../components/Footer';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import type {
  ContactEnquiry,
  SavedConfiguration,
  UserProfile,
  Vehicle,
} from '../types/vanta';
import { formatCurrency } from '../utils/vantaAssets';

type AdminTab = 'overview' | 'vehicles' | 'users' | 'enquiries';

interface OverviewStats {
  usersCount: number;
  vehiclesCount: number;
  configsCount: number;
  newMessagesCount: number;
}

interface AdminUserRow extends Omit<UserProfile, 'id'> {
  _id?: string;
  id?: string;
}

export function AdminDashboardPage() {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [configs, setConfigs] = useState<SavedConfiguration[]>([]);
  const [messages, setMessages] = useState<ContactEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Vehicle modal state (Edit / Create)
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [creatingVehicle, setCreatingVehicle] = useState(false);
  const [vName, setVName] = useState('');
  const [vSlug, setVSlug] = useState('');
  const [vModel, setVModel] = useState('');
  const [vTagline, setVTagline] = useState('');
  const [vDescription, setVDescription] = useState('');
  const [vBasePrice, setVBasePrice] = useState(189000);
  const [vHp, setVHp] = useState('840 hp');
  const [vZeroSixty, setVZeroSixty] = useState('2.5 s');
  const [vTopSpeed, setVTopSpeed] = useState('205 mph');
  const [vRange, setVRange] = useState('340 mi');
  const [vColours, setVColours] = useState<Vehicle['availableColours']>([]);
  const [vWheels, setVWheels] = useState<Vehicle['availableWheels']>([]);
  const [vInteriors, setVInteriors] = useState<Vehicle['interiorOptions']>([]);
  const [vPackages, setVPackages] = useState<Vehicle['packages']>([]);
  const [savingVehicle, setSavingVehicle] = useState(false);
  const [confirmDeleteVehicleId, setConfirmDeleteVehicleId] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [ov, veh, usr, cfg, msg] = await Promise.all([
        apiRequest<{ stats: OverviewStats }>('/api/admin/overview'),
        apiRequest<{ vehicles: Vehicle[] }>('/api/vehicles'),
        apiRequest<{ users: AdminUserRow[] }>('/api/admin/users'),
        apiRequest<{ configurations: SavedConfiguration[] }>('/api/admin/configurations'),
        apiRequest<{ messages: ContactEnquiry[] }>('/api/admin/messages'),
      ]);
      setStats(ov.stats);
      setVehicles(veh.vehicles);
      setUsers(usr.users);
      setConfigs(cfg.configurations);
      setMessages(msg.messages);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin console data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openEditVehicle = (v: Vehicle) => {
    setCreatingVehicle(false);
    setEditingVehicle(v);
    setVName(v.name);
    setVSlug(v.slug);
    setVModel(v.model);
    setVTagline(v.tagline);
    setVDescription(v.description);
    setVBasePrice(v.basePrice);
    setVHp(v.specifications.horsepower);
    setVZeroSixty(v.specifications.zeroToSixty);
    setVTopSpeed(v.specifications.topSpeed);
    setVRange(v.specifications.range);
    setVColours(v.availableColours.map((c) => ({ ...c })));
    setVWheels(v.availableWheels.map((w) => ({ ...w })));
    setVInteriors(v.interiorOptions.map((i) => ({ ...i })));
    setVPackages(v.packages.map((p) => ({ ...p })));
  };

  const openCreateVehicle = () => {
    const template = vehicles[0];
    setEditingVehicle(null);
    setCreatingVehicle(true);
    setVName('VANTA R Track Edition');
    setVSlug('vanta-r-track');
    setVModel('Series I Track');
    setVTagline('Lightweight carbon-monocoque flagship calibrated for circuit endurance.');
    setVDescription(
      'Built on the VANTA R carbon tub with active aero downforce, track-tuned suspension geometry, and bespoke atelier cabin materials.'
    );
    setVBasePrice(265000);
    setVHp('1,060 hp');
    setVZeroSixty('2.1 s');
    setVTopSpeed('218 mph');
    setVRange('325 mi');
    setVColours(
      template?.availableColours.map((c) => ({ ...c })) || [
        {
          name: 'Crimson',
          finishType: 'Tri-Coat Metallic',
          dot: '#b3171d',
          tone: '#1a0809',
          side: '062437_2a8444f8-f6f6-4207-8a98-89a8abfe8f20',
          top: '062439_5628c6a1-be6d-4042-9ca3-4f1740da7b18',
          priceDelta: 0,
        },
      ]
    );
    setVWheels(
      template?.availableWheels.map((w) => ({ ...w })) || [
        {
          name: 'Aero Spoke',
          subtitle: 'Forged Aluminium',
          size: '21" Front / 22" Rear',
          hubIndex: 0,
          priceDelta: 0,
        },
      ]
    );
    setVInteriors(
      template?.interiorOptions.map((i) => ({ ...i })) || [
        {
          name: 'Carbon Fibre',
          trim: 'Carbon',
          assetId: '062441_6a3f2899-620c-4a34-b082-06bf8dd8750f',
          priceDelta: 0,
        },
      ]
    );
    setVPackages(template?.packages.map((p) => ({ ...p })) || []);
  };

  const handleSaveVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingVehicle(true);
    setError(null);
    setNotice(null);

    const template = vehicles[0];
    const baseSpec = editingVehicle?.specifications || template?.specifications || {
      horsepower: vHp,
      torque: '920 Nm',
      zeroToSixty: vZeroSixty,
      topSpeed: vTopSpeed,
      range: vRange,
      drivetrain: 'Tri-Motor Torque-Vectoring AWD',
      weight: '1,680 kg',
      architecture: 'Monocoque Carbon Tub · 800V',
    };

    const payload = {
      name: vName.trim(),
      slug: vSlug.trim().toLowerCase(),
      model: vModel.trim(),
      tagline: vTagline.trim(),
      description: vDescription.trim(),
      basePrice: Number(vBasePrice),
      isFeatured: true,
      images: editingVehicle?.images || template?.images || {
        heroSide: vColours[0]?.side || '062437_2a8444f8-f6f6-4207-8a98-89a8abfe8f20',
        heroTop: vColours[0]?.top || '062439_5628c6a1-be6d-4042-9ca3-4f1740da7b18',
        wheelSheet: '062438_a6484b14-fb47-4a3d-a2b6-052ff392fc55',
        gallery: [],
      },
      specifications: {
        ...baseSpec,
        horsepower: vHp,
        zeroToSixty: vZeroSixty,
        topSpeed: vTopSpeed,
        range: vRange,
      },
      powerOptions: editingVehicle?.powerOptions || template?.powerOptions,
      aeroOptions: editingVehicle?.aeroOptions || template?.aeroOptions,
      availableColours: vColours,
      availableWheels: vWheels,
      interiorOptions: vInteriors,
      interiorColours: editingVehicle?.interiorColours || template?.interiorColours,
      packages: vPackages,
    };

    try {
      if (editingVehicle) {
        const res = await apiRequest<{ message: string; vehicle: Vehicle }>(
          `/api/vehicles/${editingVehicle._id}`,
          {
            method: 'PUT',
            body: JSON.stringify(payload),
          }
        );
        setVehicles((prev) =>
          prev.map((item) => (item._id === res.vehicle._id ? res.vehicle : item))
        );
        setNotice(res.message);
        setEditingVehicle(null);
      } else if (creatingVehicle) {
        const res = await apiRequest<{ message: string; vehicle: Vehicle }>(
          '/api/vehicles',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          }
        );
        setVehicles((prev) => [...prev, res.vehicle]);
        setNotice(res.message);
        setCreatingVehicle(false);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save vehicle.');
    } finally {
      setSavingVehicle(false);
    }
  };

  const handleDeleteVehicle = async (id: string) => {
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{ message: string }>(`/api/vehicles/${id}`, {
        method: 'DELETE',
      });
      setVehicles((prev) => prev.filter((v) => v._id !== id));
      setConfirmDeleteVehicleId(null);
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove vehicle.');
    }
  };

  const handleRoleChange = async (userId: string, role: 'user' | 'admin') => {
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{ message: string; user: AdminUserRow }>(
        `/api/admin/users/${userId}/role`,
        {
          method: 'PUT',
          body: JSON.stringify({ role }),
        }
      );
      setUsers((prev) =>
        prev.map((u) => ((u._id || u.id) === userId ? { ...u, role: res.user.role } : u))
      );
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update user role.');
    }
  };

  const handleMessageStatus = async (
    id: string,
    status: 'new' | 'in_progress' | 'resolved'
  ) => {
    setError(null);
    setNotice(null);
    try {
      const res = await apiRequest<{ message: string; enquiry: ContactEnquiry }>(
        `/api/admin/messages/${id}`,
        {
          method: 'PUT',
          body: JSON.stringify({ status }),
        }
      );
      setMessages((prev) =>
        prev.map((m) => (m._id === id ? { ...m, status: res.enquiry.status } : m))
      );
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update enquiry status.');
    }
  };

  return (
    <div className="min-h-screen bg-[#070505] text-white flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 md:px-12 py-14 space-y-10">
        <div className="border-b border-[#2a2424] pb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-[#c42a2a] text-[11px] uppercase tracking-[0.2em] mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Atelier Management</span>
            </div>
            <h1 className="text-[clamp(2rem,3.5vw,3rem)] font-light tracking-[-0.02em]">
              VANTA R Admin Console
            </h1>
            <p className="text-[14px] font-light text-[#a89c9c] mt-2">
              Manage vehicle models, configurator pricing deltas, client permissions, saved builds, and concierge enquiries.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'overview', label: 'Overview & Builds' },
                { id: 'vehicles', label: 'Vehicles & Pricing' },
                { id: 'users', label: 'Users & Roles' },
                { id: 'enquiries', label: 'Enquiries' },
              ] as Array<{ id: AdminTab; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`h-10 px-5 text-[12px] uppercase tracking-[0.08em] transition-colors cursor-pointer ${
                  tab === item.id
                    ? 'bg-[#c42a2a] text-white'
                    : 'bg-[#120e0e] border border-[#2a2424] text-[#a89c9c] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="px-4 py-3 border border-[#c42a2a] bg-[#1a0809] text-[13px] text-[#f0ece9]">
            {error}
          </div>
        )}

        {notice && (
          <div className="px-4 py-3 border border-[#342c2c] bg-[#1a1515] text-[13px] text-[#f0ece9] flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-[#c42a2a] shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {/* Stats Row */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-[#120e0e] border border-[#2a2424] p-6">
            <div className="flex items-center justify-between text-[#a89c9c] mb-3">
              <span className="text-[11px] uppercase tracking-[0.14em]">Clients</span>
              <Users className="w-4 h-4 text-[#c42a2a]" />
            </div>
            <p className="text-[32px] font-light tabular-nums">
              {loading ? '—' : stats?.usersCount ?? users.length}
            </p>
          </div>
          <div className="bg-[#120e0e] border border-[#2a2424] p-6">
            <div className="flex items-center justify-between text-[#a89c9c] mb-3">
              <span className="text-[11px] uppercase tracking-[0.14em]">Models</span>
              <Car className="w-4 h-4 text-[#c42a2a]" />
            </div>
            <p className="text-[32px] font-light tabular-nums">
              {loading ? '—' : vehicles.length}
            </p>
          </div>
          <div className="bg-[#120e0e] border border-[#2a2424] p-6">
            <div className="flex items-center justify-between text-[#a89c9c] mb-3">
              <span className="text-[11px] uppercase tracking-[0.14em]">Builds</span>
              <Layers className="w-4 h-4 text-[#c42a2a]" />
            </div>
            <p className="text-[32px] font-light tabular-nums">
              {loading ? '—' : configs.length}
            </p>
          </div>
          <div className="bg-[#120e0e] border border-[#2a2424] p-6">
            <div className="flex items-center justify-between text-[#a89c9c] mb-3">
              <span className="text-[11px] uppercase tracking-[0.14em]">New Enquiries</span>
              <Mail className="w-4 h-4 text-[#c42a2a]" />
            </div>
            <p className="text-[32px] font-light tabular-nums">
              {loading
                ? '—'
                : messages.filter((m) => m.status === 'new').length}
            </p>
          </div>
        </section>

        {/* Tab 1: Overview & Customer Configurations */}
        {tab === 'overview' && (
          <section className="bg-[#120e0e] border border-[#2a2424] p-6 md:p-8 space-y-6">
            <h2 className="text-[20px] font-light">Customer Saved Configurations</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-[#2a2424] text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                    <th className="py-3 pr-4 font-normal">Client</th>
                    <th className="py-3 px-4 font-normal">Model / Build</th>
                    <th className="py-3 px-4 font-normal">Paint & Wheels</th>
                    <th className="py-3 px-4 font-normal">Interior</th>
                    <th className="py-3 px-4 font-normal">Total</th>
                    <th className="py-3 pl-4 font-normal">Saved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a2424]">
                  {configs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#a89c9c]">
                        No customer builds recorded yet.
                      </td>
                    </tr>
                  ) : (
                    configs.map((cfg) => {
                      const client =
                        typeof cfg.userId === 'object' ? cfg.userId : null;
                      const veh =
                        typeof cfg.vehicleId === 'object' ? cfg.vehicleId : null;
                      return (
                        <tr key={cfg._id}>
                          <td className="py-4 pr-4">
                            <p className="text-white">{client?.name || 'Client'}</p>
                            <p className="text-[11px] text-[#a89c9c]">
                              {client?.email || ''}
                            </p>
                          </td>
                          <td className="py-4 px-4">
                            <p className="text-white">{cfg.title}</p>
                            <p className="text-[11px] text-[#a89c9c]">
                              {veh?.name || 'VANTA R'}
                            </p>
                          </td>
                          <td className="py-4 px-4 text-[#e8e2e0]">
                            {cfg.selectedColour.name} · {cfg.selectedWheel.name}
                          </td>
                          <td className="py-4 px-4 text-[#e8e2e0]">
                            {cfg.selectedInterior.name}
                          </td>
                          <td className="py-4 px-4 text-[#c42a2a] tabular-nums">
                            {formatCurrency(cfg.totalPrice)}
                          </td>
                          <td className="py-4 pl-4 text-[#a89c9c] tabular-nums">
                            {new Date(cfg.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 2: Vehicles & Pricing CRUD */}
        {tab === 'vehicles' && (
          <section className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-light">Vehicle Lineup & Pricing</h2>
              <button
                type="button"
                onClick={openCreateVehicle}
                className="h-10 px-5 bg-[#c42a2a] hover:bg-[#a92222] text-white text-[12px] uppercase tracking-[0.08em] inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Model</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {vehicles.map((v) => (
                <div
                  key={v._id}
                  className="bg-[#120e0e] border border-[#2a2424] p-7 flex flex-col justify-between space-y-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                          {v.model}
                        </p>
                        <h3 className="text-[22px] font-light mt-1">{v.name}</h3>
                      </div>
                      <p className="text-[18px] font-light tabular-nums text-[#c42a2a]">
                        {formatCurrency(v.basePrice)}
                      </p>
                    </div>
                    <p className="text-[13px] font-light text-[#a89c9c] mt-3 leading-relaxed">
                      {v.tagline}
                    </p>
                    <div className="mt-5 pt-4 border-t border-[#2a2424] grid grid-cols-2 gap-3 text-[12px]">
                      <div>
                        <span className="text-[#a89c9c] block">Output</span>
                        <span>{v.specifications.horsepower}</span>
                      </div>
                      <div>
                        <span className="text-[#a89c9c] block">0-60 mph</span>
                        <span>{v.specifications.zeroToSixty}</span>
                      </div>
                      <div>
                        <span className="text-[#a89c9c] block">Finishes</span>
                        <span>{v.availableColours.length} Paints</span>
                      </div>
                      <div>
                        <span className="text-[#a89c9c] block">Packages</span>
                        <span>{v.packages.length} Options</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#2a2424]">
                    <button
                      type="button"
                      onClick={() => openEditVehicle(v)}
                      className="h-9 px-4 bg-[#2a2525] hover:bg-[#342c2c] text-white text-[11px] uppercase tracking-[0.08em] cursor-pointer"
                    >
                      Edit Specs & Pricing
                    </button>

                    {confirmDeleteVehicleId === v._id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleDeleteVehicle(v._id)}
                          className="h-9 px-3 bg-[#c42a2a] text-white text-[11px] uppercase cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteVehicleId(null)}
                          className="h-9 px-2 border border-[#2a2424] text-[#a89c9c] text-[11px] cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteVehicleId(v._id)}
                        className="h-9 px-3 border border-[#2a2424] hover:border-[#c42a2a] text-[#a89c9c] hover:text-[#c42a2a] cursor-pointer"
                        aria-label={`Delete ${v.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tab 3: Users & Roles */}
        {tab === 'users' && (
          <section className="bg-[#120e0e] border border-[#2a2424] p-6 md:p-8 space-y-6">
            <h2 className="text-[20px] font-light">Registered Clients & Administrators</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px] border-collapse">
                <thead>
                  <tr className="border-b border-[#2a2424] text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                    <th className="py-3 pr-4 font-normal">Name</th>
                    <th className="py-3 px-4 font-normal">Email</th>
                    <th className="py-3 px-4 font-normal">Phone</th>
                    <th className="py-3 px-4 font-normal">Role</th>
                    <th className="py-3 pl-4 font-normal">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2a2424]">
                  {users.map((u) => {
                    const uid = String(u._id || u.id || '');
                    const isSelf = uid === currentUser?.id;
                    return (
                      <tr key={uid}>
                        <td className="py-4 pr-4 text-white">{u.name}</td>
                        <td className="py-4 px-4 text-[#e8e2e0]">{u.email}</td>
                        <td className="py-4 px-4 text-[#a89c9c]">{u.phone}</td>
                        <td className="py-4 px-4">
                          <select
                            value={u.role}
                            disabled={isSelf}
                            onChange={(e) =>
                              handleRoleChange(uid, e.target.value as 'user' | 'admin')
                            }
                            className="h-9 px-3 bg-[#1a1515] border border-[#2a2424] text-[12px] text-white disabled:opacity-60"
                          >
                            <option value="user">Client (user)</option>
                            <option value="admin">Administrator (admin)</option>
                          </select>
                        </td>
                        <td className="py-4 pl-4 text-[#a89c9c] tabular-nums">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Tab 4: Enquiries */}
        {tab === 'enquiries' && (
          <section className="bg-[#120e0e] border border-[#2a2424] p-6 md:p-8 space-y-6">
            <h2 className="text-[20px] font-light">Private Concierge Enquiries</h2>
            <div className="space-y-4">
              {messages.length === 0 ? (
                <p className="text-[13px] text-[#a89c9c]">No enquiries submitted yet.</p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg._id}
                    className="bg-[#1a1515] border border-[#2a2424] p-6 flex flex-col md:flex-row md:items-start justify-between gap-6"
                  >
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-[15px] font-normal text-white">
                          {msg.subject}
                        </span>
                        <span className="text-[11px] uppercase tracking-[0.12em] px-2.5 py-0.5 border border-[#342c2c] text-[#a89c9c]">
                          {msg.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#a89c9c]">
                        {msg.name} · {msg.email} · {msg.phone}
                      </p>
                      <p className="text-[14px] font-light text-[#e8e2e0] leading-relaxed pt-1">
                        {msg.message}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2 shrink-0">
                      <label className="text-[10px] uppercase tracking-[0.14em] text-[#a89c9c]">
                        Enquiry Status
                      </label>
                      <select
                        value={msg.status}
                        onChange={(e) =>
                          handleMessageStatus(
                            msg._id,
                            e.target.value as 'new' | 'in_progress' | 'resolved'
                          )
                        }
                        className="h-10 px-3 bg-[#120e0e] border border-[#2a2424] text-[12px] text-white"
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </main>

      {/* Edit / Create Vehicle Modal */}
      {(editingVehicle || creatingVehicle) && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-[720px] bg-[#120e0e] border border-[#342c2c] p-7 md:p-9 my-8 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#2a2424] pb-4">
              <h2 className="text-[22px] font-light">
                {editingVehicle ? `Edit ${editingVehicle.name}` : 'Create New Model'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingVehicle(null);
                  setCreatingVehicle(false);
                }}
                className="text-[#a89c9c] hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveVehicle} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-1.5">
                    Model Name
                  </label>
                  <input
                    type="text"
                    required
                    value={vName}
                    onChange={(e) => setVName(e.target.value)}
                    className="w-full h-10 px-3 bg-[#1a1515] border border-[#2a2424] text-[13px] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-1.5">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    required
                    value={vSlug}
                    onChange={(e) => setVSlug(e.target.value)}
                    className="w-full h-10 px-3 bg-[#1a1515] border border-[#2a2424] text-[13px] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-1.5">
                    Series Classification
                  </label>
                  <input
                    type="text"
                    required
                    value={vModel}
                    onChange={(e) => setVModel(e.target.value)}
                    className="w-full h-10 px-3 bg-[#1a1515] border border-[#2a2424] text-[13px] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-1.5">
                    Base Price (USD)
                  </label>
                  <input
                    type="number"
                    required
                    min={10000}
                    value={vBasePrice}
                    onChange={(e) => setVBasePrice(Number(e.target.value))}
                    className="w-full h-10 px-3 bg-[#1a1515] border border-[#2a2424] text-[13px] text-white tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-1.5">
                  Tagline
                </label>
                <input
                  type="text"
                  required
                  value={vTagline}
                  onChange={(e) => setVTagline(e.target.value)}
                  className="w-full h-10 px-3 bg-[#1a1515] border border-[#2a2424] text-[13px] text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#a89c9c] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  required
                  value={vDescription}
                  onChange={(e) => setVDescription(e.target.value)}
                  className="w-full p-3 bg-[#1a1515] border border-[#2a2424] text-[13px] text-white"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.12em] text-[#a89c9c] mb-1">
                    Horsepower
                  </label>
                  <input
                    type="text"
                    value={vHp}
                    onChange={(e) => setVHp(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#1a1515] border border-[#2a2424] text-[12px] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.12em] text-[#a89c9c] mb-1">
                    0-60 mph
                  </label>
                  <input
                    type="text"
                    value={vZeroSixty}
                    onChange={(e) => setVZeroSixty(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#1a1515] border border-[#2a2424] text-[12px] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.12em] text-[#a89c9c] mb-1">
                    Top Speed
                  </label>
                  <input
                    type="text"
                    value={vTopSpeed}
                    onChange={(e) => setVTopSpeed(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#1a1515] border border-[#2a2424] text-[12px] text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.12em] text-[#a89c9c] mb-1">
                    Range
                  </label>
                  <input
                    type="text"
                    value={vRange}
                    onChange={(e) => setVRange(e.target.value)}
                    className="w-full h-9 px-2.5 bg-[#1a1515] border border-[#2a2424] text-[12px] text-white"
                  />
                </div>
              </div>

              {/* Paint Pricing Deltas */}
              <div className="border-t border-[#2a2424] pt-4 space-y-2.5">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                  Paint Option Price Adjustments (USD)
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {vColours.map((c, idx) => (
                    <div key={c.name}>
                      <label className="block text-[11px] text-[#e8e2e0] mb-1">
                        {c.name}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={c.priceDelta}
                        onChange={(e) => {
                          const next = [...vColours];
                          next[idx] = { ...next[idx], priceDelta: Number(e.target.value) };
                          setVColours(next);
                        }}
                        className="w-full h-9 px-2.5 bg-[#1a1515] border border-[#2a2424] text-[12px] text-white tabular-nums"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Wheel Pricing Deltas */}
              <div className="border-t border-[#2a2424] pt-4 space-y-2.5">
                <p className="text-[11px] uppercase tracking-[0.14em] text-[#a89c9c]">
                  Forged Wheel Price Adjustments (USD)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {vWheels.map((w, idx) => (
                    <div key={w.name}>
                      <label className="block text-[11px] text-[#e8e2e0] mb-1">
                        {w.name}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={w.priceDelta}
                        onChange={(e) => {
                          const next = [...vWheels];
                          next[idx] = { ...next[idx], priceDelta: Number(e.target.value) };
                          setVWheels(next);
                        }}
                        className="w-full h-9 px-2.5 bg-[#1a1515] border border-[#2a2424] text-[12px] text-white tabular-nums"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#2a2424]">
                <button
                  type="button"
                  onClick={() => {
                    setEditingVehicle(null);
                    setCreatingVehicle(false);
                  }}
                  className="h-10 px-5 border border-[#2a2424] text-[#a89c9c] hover:text-white text-[12px] uppercase tracking-[0.08em] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingVehicle}
                  className="h-10 px-6 bg-[#c42a2a] hover:bg-[#a92222] disabled:opacity-60 text-white text-[12px] uppercase tracking-[0.08em] cursor-pointer"
                >
                  {savingVehicle ? 'Saving...' : 'Save Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
