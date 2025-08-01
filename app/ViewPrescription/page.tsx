'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import styles from '../page.module.css'
import { supabase } from '../../lib/supabaseClient' // ✅ تصحيح المسار

type Visit = {
  id: number
  doctor_name: string
  specialty: string
  clinic_address: string
  pharmacy_name: string | null
  class_name: string | null
  active_ingredient: string | null
  manufacturer: string | null
  supplier: string | null
  visit_date: string
  center_name: string
}

type VisitForm = {
  doctorName: string
  specialty: string
  clinicAddress: string
  pharmacyName: string
  className: string
  activeIngredient: string
  manufacturer: string
  supplier: string
  visitDate: string
  centerName: string
}

export default function ViewPrescription() {
  const [visits, setVisits] = useState<Visit[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [form, setForm] = useState<VisitForm>({
    doctorName: '',
    specialty: '',
    clinicAddress: '',
    pharmacyName: '',
    className: '',
    activeIngredient: '',
    manufacturer: '',
    supplier: '',
    visitDate: '',
    centerName: '',
  })

  // ✅ حالة للرسالة (Toast)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  // 📥 تحميل البيانات
  useEffect(() => {
    const fetchVisits = async () => {
      const { data, error } = await supabase
        .from('visits')
        .select('*')
        .order('visit_date', { ascending: false })

      if (error) {
        console.error('خطأ في جلب البيانات:', error)
        showToast('فشل تحميل الزيارات', 'error')
      } else {
        setVisits(data || [])
      }
    }

    fetchVisits()
  }, [])

  // ✅ دالة عرض الرسالة
  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => {
      setToast(null)
    }, 1000) // ⏱️ تختفي بعد 1 ثانية
  }

  // ✏️ تعديل
  const handleEdit = (visit: Visit) => {
    setForm({
      doctorName: visit.doctor_name,
      specialty: visit.specialty,
      clinicAddress: visit.clinic_address,
      pharmacyName: visit.pharmacy_name || '',
      className: visit.class_name || '',
      activeIngredient: visit.active_ingredient || '',
      manufacturer: visit.manufacturer || '',
      supplier: visit.supplier || '',
      visitDate: visit.visit_date,
      centerName: visit.center_name,
    })
    setEditingId(visit.id)
  }

  // 🔄 تحديث
  const handleUpdate = async () => {
    if (!editingId) return

    const { error } = await supabase
      .from('visits')
      .update({
        doctor_name: form.doctorName,
        specialty: form.specialty,
        clinic_address: form.clinicAddress,
        pharmacy_name: form.pharmacyName || null,
        class_name: form.className || null,
        active_ingredient: form.activeIngredient || null,
        manufacturer: form.manufacturer || null,
        supplier: form.supplier || null,
        visit_date: form.visitDate,
        center_name: form.centerName,
      })
      .eq('id', editingId)

    if (error) {
      console.error('خطأ في التحديث:', error)
      showToast('فشل في التحديث', 'error')
    } else {
      setVisits((prev) =>
        prev.map((v) =>
          v.id === editingId
            ? {
                ...v,
                doctor_name: form.doctorName,
                specialty: form.specialty,
                clinic_address: form.clinicAddress,
                pharmacy_name: form.pharmacyName || null,
                class_name: form.className || null,
                active_ingredient: form.activeIngredient || null,
                manufacturer: form.manufacturer || null,
                supplier: form.supplier || null,
                visit_date: form.visitDate,
                center_name: form.centerName,
              }
            : v
        )
      )
      setEditingId(null)
      resetForm()
      showToast('تم التحديث بنجاح!', 'success')
    }
  }

  // 🗑️ حذف
  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذه الزيارة؟')) return

    const { error } = await supabase.from('visits').delete().eq('id', id)

    if (error) {
      console.error('خطأ في الحذف:', error)
      showToast('فشل في الحذف', 'error')
    } else {
      setVisits((prev) => prev.filter((v) => v.id !== id))
      if (editingId === id) {
        resetForm()
        setEditingId(null)
      }
      showToast('تم الحذف بنجاح!', 'success')
    }
  }

  // 🧹 إعادة تعيين النموذج
  const resetForm = () => {
    setForm({
      doctorName: '',
      specialty: '',
      clinicAddress: '',
      pharmacyName: '',
      className: '',
      activeIngredient: '',
      manufacturer: '',
      supplier: '',
      visitDate: '',
      centerName: '',
    })
  }

  // 🖊️ تغيير الحقول
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  // 🏷️ تسمية الحقول
  function getFieldLabel(key: string): string {
    const labels: Record<string, string> = {
      doctorName: 'اسم الطبيب',
      specialty: 'التخصص',
      clinicAddress: 'عنوان العيادة',
      pharmacyName: 'اسم الصيدلية',
      className: 'فئة الدواء',
      activeIngredient: 'المادة الفعالة',
      manufacturer: 'الشركة المصنعة',
      supplier: 'الوكيل / المورد',
      visitDate: 'تاريخ الزيارة',
      centerName: 'اسم المركز',
    }
    return labels[key] || key
  }

  return (
    <div className={styles.container}>
      {/* ✅ رسالة تظهر في الأعلى وتختفي بعد 1 ثانية */}
      {toast && (
        <div className={`${styles.toast} ${toast.type === 'success' ? styles.success : styles.error}`}>
          {toast.message}
        </div>
      )}

      <h1 className={styles.title}>📋 سجل زيارات الأطباء</h1>

      {/* نموذج التعديل */}
      {editingId && (
        <div className={styles.editSection}>
          <h2 className={styles.editTitle}>✏️ تعديل الزيارة</h2>
          <div className={styles.formGrid}>
            {Object.keys(form).map((key) => (
              <div key={key} className={styles.field}>
                <label className={styles.label}>
                  {getFieldLabel(key)}
                </label>
                {key === 'clinicAddress' ? (
                  <textarea
                    name={key}
                    value={form[key as keyof VisitForm]}
                    onChange={handleChange}
                    className={styles.textarea}
                  />
                ) : key === 'visitDate' ? (
                  <input
                    type="date"
                    name={key}
                    value={form[key as keyof VisitForm]}
                    onChange={handleChange}
                    className={styles.input}
                  />
                ) : (
                  <input
                    type="text"
                    name={key}
                    value={form[key as keyof VisitForm]}
                    onChange={handleChange}
                    className={styles.input}
                  />
                )}
              </div>
            ))}
          </div>
          <div className={styles.editActions}>
            <button onClick={handleUpdate} className={styles.updateBtn}>
              ✅ تحديث
            </button>
            <button onClick={resetForm} className={styles.cancelBtn}>
              ❌ إلغاء
            </button>
          </div>
        </div>
      )}

      {/* الجدول */}
      {visits.length === 0 ? (
        <p className={styles.empty}>لا توجد زيارات مسجلة بعد.</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>الطبيب</th>
                <th className={styles.th}>التخصص</th>
                <th className={styles.th}>العيادة</th>
                <th className={styles.th}>الصيدلية</th>
                <th className={styles.th}>الفئة</th>
                <th className={styles.th}>المادة الفعالة</th>
                <th className={styles.th}>الشركة</th>
                <th className={styles.th}>الوكيل</th>
                <th className={styles.th}>التاريخ</th>
                <th className={styles.th}>المركز</th>
                <th className={styles.th}>الإجراءات</th>
              </tr>
            </thead>
            <tbody>
              {visits.map((v) => (
                <tr key={v.id}>
                  <td className={styles.td}>{v.doctor_name}</td>
                  <td className={styles.td}>{v.specialty}</td>
                  <td className={styles.td}>{v.clinic_address}</td>
                  <td className={styles.td}>{v.pharmacy_name || '—'}</td>
                  <td className={styles.td}>{v.class_name || '—'}</td>
                  <td className={styles.td}>{v.active_ingredient || '—'}</td>
                  <td className={styles.td}>{v.manufacturer || '—'}</td>
                  <td className={styles.td}>{v.supplier || '—'}</td>
                  <td className={styles.td}>
                    {v.visit_date
                      ? new Date(v.visit_date).toLocaleDateString('ar-SA')
                      : '—'}
                  </td>
                  <td className={styles.td}>{v.center_name}</td>
                  <td className={styles.td}>
                    <div className={styles.actions}>
                      <button
                        onClick={() => handleEdit(v)}
                        className={styles.editBtn}
                      >
                        ✏️
                      </button>
                      <button
                        onClick={() => handleDelete(v.id)}
                        className={styles.deleteBtn}
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Link href="/" className={styles.link}>
        ← العودة لإضافة زيارة جديدة
      </Link>
    </div>
  )
}