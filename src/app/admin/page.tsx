'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Booking, 
  PricingFormula, 
  PaymentMethod, 
  GalleryImage, 
  GalleryAlbum, 
  Testimonial, 
  SiteSettings 
} from '@/types';
import { STATUS_LABELS } from '@/lib/constants';
import { formatEUR, formatDateFrench } from '@/lib/utils';
import { 
  BarChart3, 
  Calendar, 
  Tag, 
  Image as ImageIcon, 
  MessageSquare, 
  Settings as SettingsIcon, 
  LogOut, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle,
  Eye, 
  Plus, 
  Trash2, 
  Save, 
  ShieldCheck,
  ExternalLink,
  MessageCircle,
  Smartphone,
  Upload
} from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();

  // Tab navigation
  const [activeTab, setActiveTab] = useState<'overview' | 'bookings' | 'pricing' | 'gallery' | 'testimonials' | 'settings'>('overview');
  
  // Data states
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pricing, setPricing] = useState<PricingFormula[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  // Selected Booking Modal for Details & Proof Preview
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [adminNotesInput, setAdminNotesInput] = useState('');

  // New Pricing Formula State
  const [newFormulaDuration, setNewFormulaDuration] = useState(45);
  const [newFormulaLabel, setNewFormulaLabel] = useState('45 Minutes');
  const [newFormulaFCFA, setNewFormulaFCFA] = useState(7500);
  const [newFormulaEUR, setNewFormulaEUR] = useState(12);

  // New Gallery Image State
  const [newImageTitle, setNewImageTitle] = useState('');
  const [newImageUrl, setNewImageUrl] = useState('');
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [newImagePreview, setNewImagePreview] = useState<string>('');
  const [newImageAlbum, setNewImageAlbum] = useState('alb-1');
  const [uploadingImage, setUploadingImage] = useState(false);

  // Verify auth & load all admin data in 1 single request
  useEffect(() => {
    async function loadAllAdminData() {
      try {
        const res = await fetch('/api/admin/bootstrap');
        if (res.status === 401) {
          router.push('/admin/login');
          return;
        }
        if (!res.ok) throw new Error('Erreur chargement admin');

        const data = await res.json();
        setBookings(data.bookings || []);
        setPricing(data.pricing || []);
        setPaymentMethods(data.paymentMethods || []);
        setImages(data.images || []);
        setAlbums(data.albums || []);
        setTestimonials(data.testimonials || []);
        setSettings(data.settings || null);
      } catch (err) {
        console.error('Failed to load admin data', err);
      } finally {
        setLoading(false);
      }
    }
    loadAllAdminData();
  }, [router]);

  const showNotification = (msg: string) => {
    setActionMsg(msg);
    setTimeout(() => setActionMsg(''), 4000);
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  // 1. Booking Status Updates
  const handleUpdateBookingStatus = async (bookingId: string, newStatus: Booking['status']) => {
    try {
      const res = await fetch(`/api/admin/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, admin_notes: adminNotesInput })
      });

      if (!res.ok) throw new Error('Erreur de mise à jour');
      const updated = await res.json();

      setBookings(prev => prev.map(b => b.id === bookingId ? updated.booking : b));
      if (selectedBooking?.id === bookingId) {
        setSelectedBooking(updated.booking);
      }
      showNotification(`Statut mis à jour : ${STATUS_LABELS[newStatus]?.label || newStatus}`);
    } catch {
      alert('Erreur lors de la mise à jour du statut.');
    }
  };

  // 2. Pricing Updates & Creation
  const handleAddPricing = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          duration_minutes: newFormulaDuration,
          duration_label: newFormulaLabel,
          price_fcfa: Math.round(newFormulaEUR * 655.96),
          price_eur: newFormulaEUR
        })
      });
      const data = await res.json();
      setPricing(data.pricing);
      showNotification('Nouvelle formule tarifaire ajoutée avec succès !');
    } catch {
      alert('Erreur lors de l’ajout du tarif');
    }
  };

  const handleDeletePricing = async (formulaId: string) => {
    if (!confirm('Voulez-vous vraiment supprimer cette formule ?')) return;
    try {
      const res = await fetch(`/api/admin/pricing?id=${formulaId}`, { method: 'DELETE' });
      const data = await res.json();
      setPricing(data.pricing);
      showNotification('Formule supprimée.');
    } catch {
      alert('Erreur lors de la suppression.');
    }
  };

  // 3. Testimonial Moderation
  const handleModerateTestimonial = async (id: string, isApproved: boolean) => {
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_approved: isApproved })
      });
      if (res.ok) {
        setTestimonials(prev => prev.map(t => t.id === id ? { ...t, is_approved: isApproved } : t));
        showNotification(isApproved ? 'Témoignage validé et publié !' : 'Témoignage masqué.');
      }
    } catch {
      alert('Erreur de modération');
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    if (!confirm('Supprimer définitivement ce témoignage ?')) return;
    try {
      const res = await fetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setTestimonials(prev => prev.filter(t => t.id !== id));
        showNotification('Témoignage supprimé.');
      }
    } catch {
      alert('Erreur de suppression');
    }
  };

  // 4. Gallery Photo Upload (File upload or URL)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewImageFile(file);
      const previewUrl = URL.createObjectURL(file);
      setNewImagePreview(previewUrl);
      if (!newImageTitle) {
        const baseName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
        setNewImageTitle(baseName);
      }
    }
  };

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImageFile && !newImageUrl.trim()) {
      alert('Veuillez sélectionner une image depuis votre appareil ou renseigner une URL.');
      return;
    }
    setUploadingImage(true);
    try {
      let res;
      if (newImageFile) {
        const formData = new FormData();
        formData.append('file', newImageFile);
        formData.append('title', newImageTitle.trim() || 'Photo');
        formData.append('album_id', newImageAlbum);
        res = await fetch('/api/admin/gallery', {
          method: 'POST',
          body: formData
        });
      } else {
        res = await fetch('/api/admin/gallery', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: newImageTitle.trim() || 'Photo',
            image_url: newImageUrl.trim(),
            album_id: newImageAlbum
          })
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur lors de l’ajout');
      setImages(prev => [data.image, ...prev]);
      setNewImageUrl('');
      setNewImageTitle('');
      setNewImageFile(null);
      setNewImagePreview('');
      showNotification('Photo téléversée et ajoutée à la galerie avec succès !');
    } catch (err: unknown) {
      const e = err as Error;
      alert(e.message || 'Erreur lors du téléversement');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDeleteImage = async (id: string) => {
    if (!confirm('Supprimer cette photo ?')) return;
    try {
      const res = await fetch(`/api/admin/gallery?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setImages(prev => prev.filter(img => img.id !== id));
        showNotification('Photo supprimée.');
      }
    } catch {
      alert('Erreur lors de la suppression.');
    }
  };

  // 5. Settings Save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        showNotification('Paramètres généraux mis à jour !');
      }
    } catch {
      alert('Erreur lors de la sauvegarde');
    }
  };

  // Stats calculation
  const totalBookings = bookings.length;
  const pendingProof = bookings.filter(b => b.status === 'pending_proof').length;
  const proofReceived = bookings.filter(b => b.status === 'proof_received' || b.status === 'under_verification').length;
  const confirmedBookings = bookings.filter(b => b.status === 'booking_confirmed' || b.status === 'payment_verified').length;
  const pendingTestimonials = testimonials.filter(t => !t.is_approved).length;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center text-zinc-500 text-sm">
        Chargement de l’espace administrateur...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Bar with Profile Info & Logout */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-rose-200 pb-6">
        <div>
          <div className="flex items-center space-x-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
            <span className="text-xs text-zinc-600 font-medium tracking-wider uppercase">Tableau de Bord Privé</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif text-zinc-900 font-medium mt-1">
            Gestion du Site — {settings?.pseudo || 'Élodie'}
          </h1>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto justify-end">
          <a
            href="/"
            target="_blank"
            className="px-4 py-2 rounded-xl bg-white hover:bg-rose-50 text-zinc-700 text-xs font-medium border border-rose-200 flex items-center space-x-1.5"
          >
            <span>Voir le site public</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium border border-red-500/30 flex items-center space-x-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </div>

      {/* Global Notification Toast */}
      {actionMsg && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium flex items-center space-x-2 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{actionMsg}</span>
        </div>
      )}

      {/* Navigation Tabs (Mobile & Desktop friendly) */}
      <div className="flex flex-wrap gap-2 border-b border-rose-200 pb-3">
        {[
          { key: 'overview', label: 'Vue d’ensemble', icon: BarChart3, badge: 0 },
          { key: 'bookings', label: 'Réservations', icon: Calendar, badge: proofReceived },
          { key: 'pricing', label: 'Tarifs & Durées', icon: Tag, badge: 0 },
          { key: 'gallery', label: 'Galerie & Photos', icon: ImageIcon, badge: 0 },
          { key: 'testimonials', label: 'Témoignages', icon: MessageSquare, badge: pendingTestimonials },
          { key: 'settings', label: 'Paramètres Généraux', icon: SettingsIcon, badge: 0 }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-rose-600 text-white font-semibold shadow-md'
                  : 'bg-white text-zinc-600 hover:text-zinc-900 hover:bg-rose-50'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.badge > 0 && (
                <span className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* TAB 1: OVERVIEW & STATS                                 */}
      {/* ======================================================== */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            <div className="p-6 rounded-3xl bg-rose-50/40 border border-rose-200 space-y-2">
              <span className="text-xs text-zinc-600 font-light">Total Réservations</span>
              <p className="text-3xl font-serif text-zinc-900 font-medium">{totalBookings}</p>
              <p className="text-[11px] text-zinc-500">Toutes demandes confondues</p>
            </div>

            <div className="p-6 rounded-3xl bg-rose-50/40 border border-blue-500/30 space-y-2">
              <span className="text-xs text-blue-400 font-light">Paiements à Vérifier</span>
              <p className="text-3xl font-serif text-blue-300 font-medium">{proofReceived}</p>
              <p className="text-[11px] text-zinc-500">Justificatifs reçus en attente</p>
            </div>

            <div className="p-6 rounded-3xl bg-rose-50/40 border border-emerald-500/30 space-y-2">
              <span className="text-xs text-emerald-400 font-light">Confirmées</span>
              <p className="text-3xl font-serif text-emerald-300 font-medium">{confirmedBookings}</p>
              <p className="text-[11px] text-zinc-500">Rendez-vous validés</p>
            </div>

            <div className="p-6 rounded-3xl bg-rose-50/40 border border-rose-200 space-y-2">
              <span className="text-xs text-rose-600 font-light">Avis à Modérer</span>
              <p className="text-3xl font-serif text-rose-600 font-medium">{pendingTestimonials}</p>
              <p className="text-[11px] text-zinc-500">En attente de publication</p>
            </div>

          </div>

          {/* Quick Actions & Recent Bookings preview */}
          <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-200 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-serif text-zinc-900 font-medium">Dernières Demandes Reçues</h2>
              <button
                onClick={() => setActiveTab('bookings')}
                className="text-xs text-rose-600 hover:underline"
              >
                Gérer toutes les réservations →
              </button>
            </div>

            {bookings.length === 0 ? (
              <p className="text-zinc-500 text-xs py-8 text-center">Aucune réservation pour le moment.</p>
            ) : (
              <div className="divide-y divide-zinc-900">
                {bookings.slice(0, 5).map((b) => (
                  <div key={b.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs text-rose-600 bg-amber-950/40 px-2 py-0.5 rounded border border-amber-500/20">
                          {b.booking_reference}
                        </span>
                        <span className="text-sm font-medium text-zinc-900">{b.client_name}</span>
                        <span className="text-xs text-zinc-500">({b.country})</span>
                      </div>
                      <p className="text-xs text-zinc-600">
                        {formatDateFrench(b.booking_date)} à {b.booking_time} • {b.duration_label} • {formatEUR(b.amount_eur)}
                      </p>
                    </div>

                    <div className="flex items-center space-x-3">
                      <span className={`text-[11px] px-2.5 py-1 rounded-full border ${STATUS_LABELS[b.status]?.color || 'text-zinc-600'}`}>
                        {STATUS_LABELS[b.status]?.label || b.status}
                      </span>
                      <button
                        onClick={() => {
                          setSelectedBooking(b);
                          setAdminNotesInput(b.admin_notes || '');
                        }}
                        className="p-2 rounded-lg bg-white hover:bg-rose-50 text-zinc-700 hover:text-zinc-900 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 2: GESTION DES RÉSERVATIONS                          */}
      {/* ======================================================== */}
      {activeTab === 'bookings' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-serif text-zinc-900 font-medium">Demandes de Réservation</h2>
              <p className="text-xs text-zinc-600">Consultez, vérifiez les justificatifs et validez les créneaux.</p>
            </div>
          </div>

          <div className="bg-rose-50/40 border border-rose-200 rounded-3xl overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white text-zinc-600 uppercase tracking-wider text-[10px] border-b border-rose-200">
                  <tr>
                    <th className="py-4 px-6">Réf & Client</th>
                    <th className="py-4 px-6">Date & Heure</th>
                    <th className="py-4 px-6">Durée & Tarif</th>
                    <th className="py-4 px-6">Statut</th>
                    <th className="py-4 px-6">Justificatif</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-900">
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-rose-50/30 transition-colors">
                      <td className="py-4 px-6">
                        <div className="font-mono text-rose-600 font-bold">{b.booking_reference}</div>
                        <div className="text-zinc-900 font-medium mt-0.5">{b.client_name}</div>
                        <div className="text-zinc-500 text-[11px]">{b.whatsapp_number} • {b.country}</div>
                      </td>

                      <td className="py-4 px-6 text-zinc-700">
                        <div className="font-medium text-zinc-900">{b.booking_date}</div>
                        <div className="text-zinc-500">{b.booking_time}</div>
                      </td>

                      <td className="py-4 px-6">
                        <div className="text-zinc-900 font-medium">{formatEUR(b.amount_eur)}</div>
                        <div className="text-zinc-500">{b.duration_label}</div>
                      </td>

                      <td className="py-4 px-6">
                        <span className={`inline-block text-[10px] font-medium px-2.5 py-1 rounded-full border ${STATUS_LABELS[b.status]?.color || 'text-zinc-600'}`}>
                          {STATUS_LABELS[b.status]?.label || b.status}
                        </span>
                      </td>

                      <td className="py-4 px-6">
                        {b.payment_proof ? (
                          <span className="text-emerald-400 font-medium">Reçu ({b.payment_proof.payment_method})</span>
                        ) : (
                          <span className="text-zinc-600">Non transmis</span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-right space-x-2">
                        <button
                          onClick={() => {
                            setSelectedBooking(b);
                            setAdminNotesInput(b.admin_notes || '');
                          }}
                          className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-zinc-200 text-xs font-medium border border-rose-200 inline-flex items-center space-x-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Détails & Justificatif</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 3: GESTION DES TARIFS                                */}
      {/* ======================================================== */}
      {activeTab === 'pricing' && (
        <div className="space-y-8">
          
          {/* List of current pricing formulas */}
          <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-200 space-y-6">
            <h2 className="text-xl font-serif text-zinc-900 font-medium">Grille Tarifaire Active</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {pricing.map((formula) => (
                <div key={formula.id} className="p-6 rounded-2xl bg-white border border-rose-200 space-y-4 flex flex-col justify-between">
                  <div className="space-y-2">
                    <p className="font-serif text-lg text-zinc-900 font-medium">{formula.duration_label}</p>
                    <p className="text-2xl font-serif text-rose-600 font-bold">{formatEUR(formula.price_eur)}</p>
                    <p className="text-[11px] text-zinc-500">{formula.duration_minutes} minutes</p>
                  </div>

                  <button
                    onClick={() => handleDeletePricing(formula.id)}
                    className="w-full py-2 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs border border-red-500/20 flex items-center justify-center space-x-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Supprimer</span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Form to add a new formula */}
          <form onSubmit={handleAddPricing} className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-200 space-y-6 max-w-2xl">
            <h3 className="text-lg font-serif text-zinc-900 font-medium flex items-center space-x-2">
              <Plus className="w-5 h-5 text-rose-600" />
              <span>Ajouter une nouvelle formule</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600">Durée en minutes</label>
                <input
                  type="number"
                  value={newFormulaDuration}
                  onChange={(e) => setNewFormulaDuration(parseInt(e.target.value) || 0)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600">Libellé affiché</label>
                <input
                  type="text"
                  value={newFormulaLabel}
                  onChange={(e) => setNewFormulaLabel(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600">Tarif en Euros (€)</label>
                <input
                  type="number"
                  value={newFormulaEUR}
                  onChange={(e) => setNewFormulaEUR(parseFloat(e.target.value) || 0)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm font-mono"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs uppercase tracking-wider"
            >
              Enregistrer la formule
            </button>
          </form>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 4: GESTION DE LA GALERIE                             */}
      {/* ======================================================== */}
      {activeTab === 'gallery' && (
        <div className="space-y-8">
          
          {/* Add photo form with direct file upload */}
          <form onSubmit={handleAddImage} className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-200 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-serif text-zinc-900 font-medium flex items-center space-x-2">
                <Plus className="w-5 h-5 text-rose-600" />
                <span>Ajouter une photo à la galerie</span>
              </h3>
              <span className="text-xs text-zinc-500">
                Téléversement direct depuis mobile & PC
              </span>
            </div>

            {/* Upload Zone & Preview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Option A: Direct File Upload */}
              <div className="space-y-2">
                <label className="text-xs text-zinc-600 font-medium flex items-center space-x-1.5">
                  <Upload className="w-4 h-4 text-rose-600" />
                  <span>Option recommandée : Téléverser un fichier</span>
                </label>
                
                <div className="relative border-2 border-dashed border-rose-200 hover:border-rose-400 rounded-2xl p-6 text-center transition-colors bg-rose-50/30 cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center space-y-2">
                    <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm text-zinc-900 font-medium">
                        {newImageFile ? newImageFile.name : 'Choisir une photo sur votre appareil'}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        JPG, PNG, WEBP (Galerie mobile ou dossier PC)
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Option B: Manual URL & Preview */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs text-zinc-600 font-medium">
                    Ou coller l’URL d’une image existante
                  </label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={newImageUrl}
                    onChange={(e) => {
                      setNewImageUrl(e.target.value);
                      if (!newImageFile) setNewImagePreview(e.target.value);
                    }}
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500"
                  />
                </div>

                {/* Live Preview Box */}
                {(newImagePreview || newImageUrl) && (
                  <div className="flex items-center space-x-3 p-3 rounded-xl bg-white border border-rose-200">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-black shrink-0 relative border border-rose-300">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={newImagePreview || newImageUrl} 
                        alt="Aperçu" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-xs text-zinc-600 truncate flex-1">
                      <p className="text-zinc-900 font-medium truncate">Aperçu prêt</p>
                      <p className="text-[11px] text-zinc-500 truncate">{newImageFile ? `${(newImageFile.size / 1024).toFixed(1)} KB` : newImageUrl}</p>
                    </div>
                    {newImageFile && (
                      <button
                        type="button"
                        onClick={() => {
                          setNewImageFile(null);
                          setNewImagePreview('');
                        }}
                        className="text-xs text-red-400 hover:text-red-300 px-2 py-1"
                      >
                        Retirer
                      </button>
                    )}
                  </div>
                )}
              </div>

            </div>

            {/* Title & Album Destination */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-rose-100">
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600">Titre ou légende de la photo</label>
                <input
                  type="text"
                  placeholder="Ex : Soirée cocktail, Portrait élégant..."
                  value={newImageTitle}
                  onChange={(e) => setNewImageTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600">Album de destination</label>
                <select
                  value={newImageAlbum}
                  onChange={(e) => setNewImageAlbum(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm focus:outline-none focus:border-rose-500"
                >
                  {albums.map(a => (
                    <option key={a.id} value={a.id}>{a.title} {a.is_private ? '(Privé avec code)' : '(Public)'}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={uploadingImage}
                className="px-8 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs uppercase tracking-wider transition-all disabled:opacity-50 flex items-center space-x-2"
              >
                <Upload className="w-4 h-4" />
                <span>{uploadingImage ? 'Téléversement en cours...' : 'Téléverser & Ajouter à la galerie'}</span>
              </button>
            </div>
          </form>

          {/* Photos grid */}
          <div className="p-6 sm:p-8 rounded-3xl bg-rose-50/40 border border-rose-200 space-y-6">
            <h3 className="text-lg font-serif text-zinc-900 font-medium">Photos actuelles ({images.length})</h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {images.map((img) => (
                <div key={img.id} className="relative aspect-[3/4] rounded-2xl overflow-hidden group border border-rose-200 bg-white">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.image_url} alt={img.title || ''} className="w-full h-full object-cover" />
                  
                  <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3">
                    <p className="text-[11px] text-zinc-900 font-medium truncate">{img.title}</p>
                    <button
                      onClick={() => handleDeleteImage(img.id)}
                      className="p-2 rounded-lg bg-red-600 hover:bg-red-500 text-white self-center transition-colors"
                      title="Supprimer la photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 5: GESTION DES TÉMOIGNAGES                           */}
      {/* ======================================================== */}
      {activeTab === 'testimonials' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-serif text-zinc-900 font-medium">Modération des Témoignages</h2>
            <p className="text-xs text-zinc-600">Validez les avis avant leur affichage public sur le site.</p>
          </div>

          <div className="space-y-4">
            {testimonials.map((t) => (
              <div key={t.id} className="p-6 rounded-2xl bg-rose-50/40 border border-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="text-zinc-900 font-medium text-sm">{t.client_name}</span>
                    <span className="text-zinc-500 text-xs">({t.country})</span>
                    <span className="text-rose-600 text-xs">★ {t.rating}/5</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${t.is_approved ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-50 text-rose-600 border-amber-500/20'}`}>
                      {t.is_approved ? 'Publié' : 'En attente de validation'}
                    </span>
                  </div>
                  <p className="text-zinc-700 text-xs sm:text-sm font-light italic leading-relaxed">
                    « {t.comment} »
                  </p>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  {t.is_approved ? (
                    <button
                      onClick={() => handleModerateTestimonial(t.id, false)}
                      className="px-3 py-1.5 rounded-lg bg-white hover:bg-rose-50 text-zinc-700 text-xs border border-rose-200"
                    >
                      Masquer
                    </button>
                  ) : (
                    <button
                      onClick={() => handleModerateTestimonial(t.id, true)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md"
                    >
                      Approuver & Publier
                    </button>
                  )}

                  <button
                    onClick={() => handleDeleteTestimonial(t.id)}
                    className="p-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/20"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* TAB 6: PARAMÈTRES GÉNÉRAUX                               */}
      {/* ======================================================== */}
      {activeTab === 'settings' && settings && (
        <form onSubmit={handleSaveSettings} className="p-6 sm:p-10 rounded-3xl bg-rose-50/40 border border-rose-200 space-y-8 max-w-3xl">
          <div className="flex items-center justify-between border-b border-rose-200 pb-4">
            <h2 className="text-xl font-serif text-zinc-900 font-medium">Paramètres & Profil</h2>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs uppercase tracking-wider flex items-center space-x-2 shadow-lg"
            >
              <Save className="w-4 h-4" />
              <span>Enregistrer les modifications</span>
            </button>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600 font-medium">Prénom ou Pseudonyme</label>
                <input
                  type="text"
                  value={settings.pseudo}
                  onChange={(e) => setSettings({ ...settings, pseudo: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600 font-medium">Numéro WhatsApp (avec indicatif)</label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm font-mono"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-medium">Phrase d’accroche (Tagline)</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-medium">Courte présentation (Accueil)</label>
              <textarea
                rows={2}
                value={settings.short_bio}
                onChange={(e) => setSettings({ ...settings, short_bio: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-medium">Présentation complète (Page À Propos)</label>
              <textarea
                rows={4}
                value={settings.full_bio}
                onChange={(e) => setSettings({ ...settings, full_bio: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600 font-medium">Photo principale (Hero)</label>
                <input
                  type="url"
                  value={settings.hero_image_url}
                  onChange={(e) => setSettings({ ...settings, hero_image_url: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600 font-medium">Email de contact</label>
                <input
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600 font-medium">Numéro Zangi (Réservations)</label>
                <input
                  type="text"
                  value={settings.zangi_number || '3905199374'}
                  onChange={(e) => setSettings({ ...settings, zangi_number: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm font-mono"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs text-zinc-600 font-medium">Nom d’utilisateur Telegram</label>
                <input
                  type="text"
                  value={settings.telegram_username || 'Cazbz'}
                  onChange={(e) => setSettings({ ...settings, telegram_username: e.target.value.replace(/^@/, '') })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-sm font-mono"
                />
              </div>
            </div>

          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs uppercase tracking-wider"
          >
            Enregistrer tous les paramètres
          </button>
        </form>
      )}

      {/* ======================================================== */}
      {/* BOOKING DETAILS & PROOF PREVIEW MODAL                    */}
      {/* ======================================================== */}
      {selectedBooking && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-rose-50/40 border border-rose-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl">
            
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-rose-200 pb-4">
              <div>
                <span className="text-xs text-zinc-500 uppercase">Détails de la réservation</span>
                <h3 className="font-mono text-xl font-bold text-rose-600">
                  {selectedBooking.booking_reference}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBooking(null)}
                className="p-2 rounded-full bg-white text-zinc-600 hover:text-zinc-900"
              >
                ✕
              </button>
            </div>

            {/* Client Info Grid */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-zinc-500">Visiteur</p>
                <p className="text-zinc-900 font-medium mt-0.5">{selectedBooking.client_name}</p>
              </div>
              <div>
                <p className="text-zinc-500">Pays</p>
                <p className="text-zinc-900 font-medium mt-0.5">{selectedBooking.country}</p>
              </div>
              <div>
                <p className="text-zinc-500">Numéro WhatsApp</p>
                <a
                  href={`https://wa.me/${selectedBooking.whatsapp_number.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-400 hover:underline flex items-center space-x-1 mt-0.5 font-mono"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>{selectedBooking.whatsapp_number}</span>
                </a>
              </div>
              <div>
                <p className="text-zinc-500">Email</p>
                <p className="text-zinc-900 font-medium mt-0.5">{selectedBooking.email || 'Non renseigné'}</p>
              </div>
              <div>
                <p className="text-zinc-500">Date & Heure du RDV</p>
                <p className="text-zinc-900 font-medium mt-0.5">{formatDateFrench(selectedBooking.booking_date)} à {selectedBooking.booking_time}</p>
              </div>
              <div>
                <p className="text-zinc-500">Montant total</p>
                <p className="text-rose-600 font-bold mt-0.5">{formatEUR(selectedBooking.amount_eur)}</p>
              </div>
            </div>

            {selectedBooking.client_notes && (
              <div className="p-4 rounded-xl bg-white border border-rose-200 text-xs">
                <p className="text-zinc-600 font-medium">Commentaire du client :</p>
                <p className="text-zinc-700 mt-1 italic">« {selectedBooking.client_notes} »</p>
              </div>
            )}

            {/* Payment Proof Section */}
            <div className="p-4 sm:p-6 rounded-2xl bg-white border border-rose-200 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-600">
                Justificatif de Paiement Téléversé
              </h4>

              {selectedBooking.payment_proof ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-zinc-500">Moyen déclaré</p>
                      <p className="text-zinc-900 font-medium">{selectedBooking.payment_proof.payment_method}</p>
                    </div>
                    <div>
                      <p className="text-zinc-500">Montant déclaré</p>
                      <p className="text-zinc-900 font-medium">{selectedBooking.payment_proof.declared_amount} €</p>
                    </div>
                  </div>

                  {/* Receipt Image / Link preview */}
                  <div className="border border-rose-200 rounded-xl overflow-hidden bg-rose-50/30 p-3 text-center">
                    {selectedBooking.payment_proof.receipt_file_url.toLowerCase().includes('.pdf') ? (
                      <div className="py-6 text-xs text-zinc-600">
                        Document PDF téléversé
                      </div>
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={selectedBooking.payment_proof.receipt_file_url}
                        alt="Justificatif"
                        className="max-h-72 mx-auto object-contain rounded-lg"
                      />
                    )}
                    <a
                      href={selectedBooking.payment_proof.receipt_file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center space-x-1 text-xs text-rose-600 hover:underline mt-3 font-medium"
                    >
                      <span>Ouvrir l’original en grand</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-zinc-500 italic">Aucun justificatif transmis pour le moment.</p>
              )}
            </div>

            {/* Admin Notes */}
            <div className="space-y-1.5">
              <label className="text-xs text-zinc-600 font-medium">Notes internes (Admin)</label>
              <textarea
                rows={2}
                placeholder="Ajouter une note de suivi..."
                value={adminNotesInput}
                onChange={(e) => setAdminNotesInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-rose-200 text-zinc-900 text-xs resize-none"
              />
            </div>

            {/* Action Buttons to validate / reject */}
            <div className="space-y-2 pt-2 border-t border-rose-200">
              <p className="text-xs font-semibold text-zinc-600">Modifier le statut de la demande :</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => handleUpdateBookingStatus(selectedBooking.id, 'payment_verified')}
                  className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                >
                  Paiement Vérifié
                </button>
                <button
                  onClick={() => handleUpdateBookingStatus(selectedBooking.id, 'booking_confirmed')}
                  className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-zinc-900 text-xs font-semibold transition-colors"
                >
                  Confirmer RDV
                </button>
                <button
                  onClick={() => handleUpdateBookingStatus(selectedBooking.id, 'payment_rejected')}
                  className="py-2.5 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-zinc-900 text-xs font-semibold transition-colors"
                >
                  Refuser Paiement
                </button>
                <button
                  onClick={() => handleUpdateBookingStatus(selectedBooking.id, 'booking_cancelled')}
                  className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-colors"
                >
                  Annuler Réservation
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

