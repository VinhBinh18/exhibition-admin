"use client";
import React, { createContext, useContext, ReactNode } from 'react';
import { useCrud, type State } from '@/hooks/use-crud';

interface CrudContextType {
  handleGet: (data?: any) => Promise<void>;
  handleAdd: (data?: any) => Promise<any>;
  handleUpdate: (data?: any) => Promise<void>;
  handleDelete: (data?: any) => Promise<void>;
  state: State;
}

const CrudContext = createContext<CrudContextType | undefined>(undefined);

export const CrudProvider = ({ initialData = [], listApi, children }: { initialData?: any[]; listApi: {
    get: (data?: any) => Promise<any>;
    add: (data?: any) => Promise<any>;
    update: (data?: any) => Promise<any>;
    delete: (data?: any) => Promise<any>;
}; children: ReactNode }) => {
  const {
    state,
    setRowData,
    setLoading,
  } = useCrud({ initialData });

  const { get, add, update, delete: deleteFn } = listApi;

  const handleGet = async (data?: any) => {
    setLoading(true);
    const response = await get(data);
    setLoading(false);
    setRowData(response);
  };

  const handleAdd = async (data?: any) => {
    setLoading(true);
    const response = await add(data);
    await handleGet();
    return response;
  };

  const handleUpdate = async (data?: any) => {
    await update(data);
    await handleGet();
  };

  const handleDelete = async (data?: any) => {
    setLoading(true);
    await deleteFn(data);
    await handleGet();
  };

  return (
    <CrudContext.Provider 
        value={{ 
            state,
            handleGet,
            handleAdd,
            handleUpdate,
            handleDelete,
    }}
    >
            {children}
    </CrudContext.Provider>
    );
};

export const useCrudContext = () => {
  const context = useContext(CrudContext);
  if (!context) {
    throw new Error('useCrudContext must be used within a CrudProvider');
  }
  return context;
};
