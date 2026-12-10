import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock window.location
Object.defineProperty(window, 'location', {
  value: {
    href: '',
  },
  writable: true,
});

// Mock FormData
global.FormData = class FormData {
  private data: Map<string, any> = new Map();
  
  append(name: string, value: any) {
    this.data.set(name, value);
  }
  
  delete(name: string) {
    this.data.delete(name);
  }
  
  get(name: string) {
    return this.data.get(name);
  }
  
  getAll(name: string) {
    return [this.data.get(name)];
  }
  
  has(name: string) {
    return this.data.has(name);
  }
  
  set(name: string, value: any) {
    this.data.set(name, value);
  }
  
  forEach(callback: (value: any, key: string) => void) {
    this.data.forEach((value, key) => callback(value, key));
  }
} as any; 