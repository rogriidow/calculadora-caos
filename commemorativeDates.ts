import { promises as fs } from 'fs';
import path from 'path';

interface CommemorativeDate {
  data: string; // YYYY-MM-DD
  nome: string;
  tipo: string;
  antecedencia_dias: number;
}

const csvPath = path.join(process.cwd(), 'src/data/datas_varejo.csv');

export async function fetchHolidaysFromApi(year: number): Promise<CommemorativeDate[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/api/feriados?year=${year}`);
    if (!res.ok) {
      throw new Error(`Failed to fetch holidays from API: ${res.statusText}`);
    }
    const data = await res.json();
    return data.map((item: any) => ({
      data: item.date,
      nome: item.name,
      tipo: item.type,
      antecedencia_dias: 15, // Default for now, can be dynamic
    }));
  } catch (error) {
    console.error(`Error fetching holidays from API for year ${year}:`, error);
    return [];
  }
}

export async function loadCommemorativeDatesFromCsv(): Promise<CommemorativeDate[]> {
  try {
    const fileContents = await fs.readFile(csvPath, 'utf8');
    const lines = fileContents.split('\n').filter(line => line.trim() !== '');
    const headers = lines[0].split(',');
    const dates: CommemorativeDate[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      if (values.length === headers.length) {
        dates.push({
          data: values[0],
          nome: values[1],
          tipo: values[2],
          antecedencia_dias: parseInt(values[3]) || 15,
        });
      }
    }
    return dates;
  } catch (error) {
    console.error('Error loading commemorative dates from CSV:', error);
    return [];
  }
}

export async function getCommemorativeDates(year: number): Promise<CommemorativeDate[]> {
  let dates = await fetchHolidaysFromApi(year);
  if (dates.length === 0) {
    console.warn('API fallback: Using CSV for commemorative dates.');
    dates = await loadCommemorativeDatesFromCsv();
  }
  return dates;
}

