'use client'

import { useState } from 'react'
import Link from 'next/link'
import styles from './page.module.css'
import { supabase } from '../lib/supabaseClient'

type Visit = {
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

export default function Home() {
  const [visit, setVisit] = useState<Visit>({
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

  // حالة لعرض الرسالة
  const [notification, setNotification] = useState<string | null>(null)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setVisit((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const { error } = await supabase
      .from('visits')
      .insert([
        {
          doctor_name: visit.doctorName,
          specialty: visit.specialty,
          clinic_address: visit.clinicAddress,
          pharmacy_name: visit.pharmacyName,
          class_name: visit.className,
          active_ingredient: visit.activeIngredient,
          manufacturer: visit.manufacturer,
          supplier: visit.supplier,
          visit_date: visit.visitDate,
          center_name: visit.centerName,
        },
      ])

    if (error) {
      console.error('خطأ في حفظ الزيارة:', error)
      // عرض رسالة خطأ
      setNotification('فشل الحفظ: ' + (error.message || 'خطأ غير معروف'))
    } else {
      // عرض رسالة نجاح
      setNotification('✅ تم حفظ الزيارة بنجاح!')
      setVisit({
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

    // إخفاء الرسالة بعد 3 ثوانٍ
    setTimeout(() => {
      setNotification(null)
    }, 3000)
  }

  return (
    <div className={styles.container}>
      {/* رسالة الإشعار في الأعلى */}
      {notification && (
        <div className={styles.notification}>
          {notification}
        </div>
      )}

      <h1 className={styles.title}>📝 تسجيل زيارة طبيب</h1>

      <form onSubmit={handleSubmit} className={styles.form}>
        <InputField
          label="اسم الطبيب"
          name="doctorName"
          value={visit.doctorName}
          onChange={handleChange}
          required
        />
        <InputField
          label="التخصص"
          name="specialty"
          value={visit.specialty}
          onChange={handleChange}
          required
        />
        <TextareaField
          label="عنوان العيادة"
          name="clinicAddress"
          value={visit.clinicAddress}
          onChange={handleChange}
          required
        />
        <InputField
          label="اسم الصيدلية"
          name="pharmacyName"
          value={visit.pharmacyName}
          onChange={handleChange}
        />
        <InputField
          label="فئة الدواء (Class)"
          name="className"
          value={visit.className}
          onChange={handleChange}
        />
        <InputField
          label="المادة الفعالة"
          name="activeIngredient"
          value={visit.activeIngredient}
          onChange={handleChange}
        />
        <InputField
          label="الشركة المصنعة"
          name="manufacturer"
          value={visit.manufacturer}
          onChange={handleChange}
        />
        <InputField
          label="الشركة الموردة / الوكيل"
          name="supplier"
          value={visit.supplier}
          onChange={handleChange}
        />
        <InputField
          label="تاريخ الزيارة"
          name="visitDate"
          type="date"
          value={visit.visitDate}
          onChange={handleChange}
          required
        />
        <InputField
          label="اسم المركز"
          name="centerName"
          value={visit.centerName}
          onChange={handleChange}
          required
        />

        <button type="submit" className={styles.submitButton}>
          ✅ حفظ الزيارة
        </button>
      </form>

      <Link href="/ViewPrescription" className={styles.link}>
        🔍 عرض جميع الزيارات
      </Link>
    </div>
  )
}

// --- مكونات الإدخال ---
function InputField({
  label,
  name,
  value,
  onChange,
  type = 'text',
  required = false,
}: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  type?: string
  required?: boolean
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label} {required && <span className={styles.required}>*</span>}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={styles.input}
      />
    </div>
  )
}

function TextareaField({
  label,
  name,
  value,
  onChange,
  required = false,
}: {
  label: string
  name: string
  value: string
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void
  required?: boolean
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label} {required && <span className={styles.required}>*</span>}
      </label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        className={styles.textarea}
      />
    </div>
  )
}