import React, { createContext, useCallback, useContext, useState } from 'react';

import { DEFAULT_ORDER_INTAKE } from '../data/orderData';
import { OrderIntakeData, ReportProduct, SupportedLanguage } from '../types/astraTypes';

interface AstraOrderContextValue {
  orderIntake: OrderIntakeData;
  activeLanguage: SupportedLanguage;
  docketReference: string;
  setActiveLanguage: (language: SupportedLanguage) => void;
  selectProductForOrder: (product: ReportProduct) => void;
  updateOrderIntake: (patch: Partial<OrderIntakeData>) => void;
  submitOrderIntake: (data: OrderIntakeData) => string;
}

const AstraOrderContext = createContext<AstraOrderContextValue | undefined>(undefined);

/**
 * Provides shared order intake, active language, and generated docket state across Astra routes.
 */
export function AstraOrderProvider({ children }: { children: React.ReactNode }) {
  const [orderIntake, setOrderIntake] = useState<OrderIntakeData>(DEFAULT_ORDER_INTAKE);
  const [activeLanguage, setActiveLanguageState] = useState<SupportedLanguage>('en-IN');
  const [docketReference, setDocketReference] = useState<string>('AST-20261117-8492');

  const setActiveLanguage = useCallback((language: SupportedLanguage) => {
    setActiveLanguageState(language);
    setOrderIntake((prev) => ({ ...prev, reportLanguage: language }));
  }, []);

  const selectProductForOrder = useCallback((product: ReportProduct) => {
    setOrderIntake((prev) => ({
      ...prev,
      productId: product.id,
      productTitle: product.title,
      productPrice: product.price,
      productBadge: product.shortBadge,
    }));
  }, []);

  const updateOrderIntake = useCallback((patch: Partial<OrderIntakeData>) => {
    setOrderIntake((prev) => ({ ...prev, ...patch }));
  }, []);

  const submitOrderIntake = useCallback((data: OrderIntakeData) => {
    setOrderIntake(data);
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newRef = `AST-20261219-${randomSuffix}`;
    setDocketReference(newRef);
    return newRef;
  }, []);

  return (
    <AstraOrderContext.Provider
      value={{
        orderIntake,
        activeLanguage,
        docketReference,
        setActiveLanguage,
        selectProductForOrder,
        updateOrderIntake,
        submitOrderIntake,
      }}
    >
      {children}
    </AstraOrderContext.Provider>
  );
}

export function useAstraOrder(): AstraOrderContextValue {
  const context = useContext(AstraOrderContext);
  if (!context) {
    throw new Error('useAstraOrder must be used within an AstraOrderProvider');
  }
  return context;
}
