import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoanProductsPage from './LoanProductsPage';
import LoanProductFormPage from './LoanProductFormPage';

export default function ProductRoutes() {
  return (
    <Routes>
      <Route path="/products/loan-products" element={<LoanProductsPage />} />
      <Route path="/products/loan-products/new" element={<LoanProductFormPage />} />
      <Route path="/products/loan-products/:id/edit" element={<LoanProductFormPage />} />
      <Route path="*" element={<Navigate to="/products/loan-products" replace />} />
    </Routes>
  );
}
