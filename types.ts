export type Language = 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'mr';
export type UserRole = 'farmer' | 'admin';

export interface User {
  name: string;
  phone: string;
  email?: string;
  role: UserRole;
  language: Language;
  avatar?: string;
  uid: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
  isAudio?: boolean;
  groundingChunks?: any[];
}

export enum AppView {
  LANDING = 'LANDING',
  AUTH = 'AUTH',
  DASHBOARD = 'DASHBOARD',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  TEACHER = 'TEACHER',
  DOCTOR = 'DOCTOR',
  LESSONS = 'LESSONS',
  PROFILE = 'PROFILE'
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  FIELDS = 'FIELDS',
  ANALYTICS = 'ANALYTICS',
  ADVISOR = 'ADVISOR',
  DOCTOR = 'DOCTOR'
}

export interface Field {
  id: string;
  name: string;
  crop: string;
  acres: number;
  imageUrl: string;
  status: 'Healthy' | 'Critical' | 'Warning';
  moisture: number;
  temperature: number;
  plantedDate: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
}