// pages/Home.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export default function Home() {
  const [prescriptions, setPrescriptions] = useState([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("prescriptions")) || [];
    setPrescriptions(data);
  }, []);

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">الوصفات الطبية</h1>
      <Link
        to="/edit/new"
        className="bg-blue-600 text-white px-4 py-2 rounded mb-4 inline-block"
      >
        إضافة وصفة جديدة
      </Link>
      <ul className="space-y-2">
        {prescriptions.map((p, index) => (
          <li key={index} className="border p-2 rounded shadow">
            <p><strong>اسم الطبيب:</strong> {p.doctor}</p>
            <p><strong>المادة الفعالة:</strong> {p.activeIngredient}</p>
            <div className="mt-2 flex gap-4">
              <Link to={`/view/${index}`} className="text-blue-600">عرض</Link>
              <Link to={`/edit/${index}`} className="text-green-600">تعديل</Link>
              <Link to={`/delete/${index}`} className="text-red-600">حذف</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
