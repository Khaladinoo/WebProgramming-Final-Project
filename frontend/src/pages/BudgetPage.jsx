import { useEffect, useState } from 'react';
import api from '../api/client';
import Navbar from '../components/Navbar';
import SummaryCard from '../components/SummaryCard';

function currentMonthStr() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}