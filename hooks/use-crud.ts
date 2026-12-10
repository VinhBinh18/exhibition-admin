import { useReducer } from 'react';

interface Item {
  id: string;
  [key: string]: any;
}

export interface State {
  rowData: Item[];
  isEditing: boolean;
  editingRowId: string | null;
  isLoading: boolean;
}

type Action =
  | { type: 'SET_ROW_DATA'; payload: Item[] }
  | { type: 'START_EDITING'; payload: string }
  | { type: 'STOP_EDITING' }
  | { type: 'UPDATE_ROW'; payload: Item }
  | { type: 'DELETE_ROW'; payload: string }
  | { type: 'ADD_ROW'; payload: Item }
  | { type: 'SET_LOADING'; payload: boolean };

const initialState: State = {
  rowData: [],
  isEditing: false,
  editingRowId: null,
  isLoading: false,
};

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'SET_ROW_DATA':
      return { ...state, rowData: action.payload, isLoading: false };
    case 'START_EDITING':
      return { ...state, isEditing: true, editingRowId: action.payload };
    case 'STOP_EDITING':
      return { ...state, isEditing: false, editingRowId: null };
    case 'UPDATE_ROW':
      return {
        ...state,
        rowData: state.rowData.map((row) =>
          row.id === action.payload.id ? action.payload : row
        ),
        isEditing: false,
        editingRowId: null,
        isLoading: false,
      };
    case 'DELETE_ROW':
      return {
        ...state,
        rowData: state.rowData.filter((row) => row.id !== action.payload),
        isLoading: false,
      };
    case 'ADD_ROW':
      return {
        ...state,
        rowData: [...state.rowData, action.payload],
        isLoading: false,
      };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    default:
      return state;
  }
};

interface UseCrudOptions {
  initialData?: Item[];
}

export interface UseCrudReturn {
  state: State;
  setRowData: (data: Item[]) => void;
  addRow: (newRow: Item) => void;
  updateRow: (updatedRow: Item) => void;
  deleteRow: (id: string) => void;
  startEditing: (id: string) => void;
  stopEditing: () => void;
  setLoading: (isLoading: boolean) => void;
}

export function useCrud({ initialData = [] }: UseCrudOptions = {}): UseCrudReturn {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    rowData: initialData,
  });

  const setRowData = (data: Item[]) => {
    dispatch({ type: 'SET_ROW_DATA', payload: data });
  };

  const addRow = (newRow: Item) => {
    dispatch({ type: 'ADD_ROW', payload: newRow });
  };

  const updateRow = (updatedRow: Item) => {
    dispatch({ type: 'UPDATE_ROW', payload: updatedRow });
  };

  const deleteRow = (id: string) => {
    dispatch({ type: 'DELETE_ROW', payload: id });
  };

  const startEditing = (id: string) => {
    dispatch({ type: 'START_EDITING', payload: id });
  };

  const stopEditing = () => {
    dispatch({ type: 'STOP_EDITING' });
  };

  const setLoading = (isLoading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: isLoading });
  };

  return {
    state,
    setRowData,
    addRow,
    updateRow,
    deleteRow,
    startEditing,
    stopEditing,
    setLoading,
  };
}