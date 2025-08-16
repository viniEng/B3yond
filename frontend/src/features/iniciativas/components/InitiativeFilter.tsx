import {
  Card,
  CardContent,
  CardHeader,
  IconButton,
  FormControlLabel,
  Checkbox,
  Typography,
  Divider,
  TextField,
  Grid,
  Box
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { useState } from "react";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { ptBR } from "date-fns/locale";

interface InitiativeFilterProps {
  categories?: string[];
  statuses?: string[];
  kpis?: string[];
  onFilterChange: (filters: {
    categories: string[];
    statuses: string[];
    kpis: string[];
    startDate: Date | null;
    endDate: Date | null;
  }) => void;
}

export const InitiativeFilter: React.FC<InitiativeFilterProps> = ({
  categories = [],
  statuses = [],
  kpis = [],
  onFilterChange
}) => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedKpis, setSelectedKpis] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const updateFilters = (updates: Partial<{
    categories: string[];
    statuses: string[];
    kpis: string[];
    startDate: Date | null;
    endDate: Date | null;
  }>) => {
    const newFilters = {
      categories: updates.categories ?? selectedCategories,
      statuses: updates.statuses ?? selectedStatuses,
      kpis: updates.kpis ?? selectedKpis,
      startDate: updates.startDate ?? startDate,
      endDate: updates.endDate ?? endDate
    };
    onFilterChange(newFilters);
  };

  const toggle = (
    value: string,
    selected: string[],
    setSelected: (v: string[]) => void,
    key: "categories" | "statuses" | "kpis"
  ) => {
    const updated = selected.includes(value)
      ? selected.filter((v) => v !== value)
      : [...selected, value];
    setSelected(updated);
    updateFilters({ [key]: updated } as any);
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedStatuses([]);
    setSelectedKpis([]);
    setStartDate(null);
    setEndDate(null);
    onFilterChange({
      categories: [],
      statuses: [],
      kpis: [],
      startDate: null,
      endDate: null
    });
  };

  // Função para renderizar um grupo de checkboxes em duas colunas
  const renderTwoColumnCheckboxes = (
    items: string[],
    selected: string[],
    setSelected: (v: string[]) => void,
    key: "categories" | "statuses" | "kpis"
  ) => (
    <Grid container>
      {items.map((item) => (
        <Grid item xs={6} key={item}>
          <FormControlLabel
            control={
              <Checkbox
                checked={selected.includes(item)}
                onChange={() => toggle(item, selected, setSelected, key)}
              />
            }
            label={item}
          />
        </Grid>
      ))}
    </Grid>
  );

  return (
    <Card sx={{ width: "100%", backgroundColor: "#fff" }}>
      <CardHeader
        title={<Typography variant="h6" sx={{ fontWeight: 'bold' }}>Filtrar</Typography>}
        action={
          <IconButton onClick={clearFilters}>
            <CloseIcon />
          </IconButton>
        }
      />
      <Divider />
      <CardContent>
        {/* Cada seção abaixo da outra */}
        <Box mb={3}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }} gutterBottom>
            Categorias
          </Typography>
          {/* Passa sempre o array completo categories */}
          {renderTwoColumnCheckboxes(categories, selectedCategories, setSelectedCategories, "categories")}
        </Box>

        <Box mb={3}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }} gutterBottom>
            Status
          </Typography>
          {/* Passa sempre o array completo statuses */}
          {renderTwoColumnCheckboxes(statuses, selectedStatuses, setSelectedStatuses, "statuses")}
        </Box>

        <Box mb={3}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }} gutterBottom>
            KPIs
          </Typography>
          {/* Passa sempre o array completo kpis */}
          {renderTwoColumnCheckboxes(kpis, selectedKpis, setSelectedKpis, "kpis")}
        </Box>

        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }} gutterBottom>
            Data
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ptBR}>
            <DatePicker
              label="Data inicial"
              value={startDate}
              onChange={(date) => {
                setStartDate(date);
                updateFilters({ startDate: date });
              }}
              sx={{ mr: 1, mb: 1 }}
              renderInput={(params) => <TextField fullWidth {...params} sx={{ mb: 1 }} />}
            />
            <DatePicker
              label="Data final"
              value={endDate}
              onChange={(date) => {
                setEndDate(date);
                updateFilters({ endDate: date });
              }}
              renderInput={(params) => <TextField fullWidth {...params} />}
            />
          </LocalizationProvider>
        </Box>
      </CardContent>
    </Card>
  );
};

export default InitiativeFilter;
