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

export interface IdeasFilterProps {
  categories?: string[];
  onFilterChange: (filters: {
    categories: string[];
    startDate: Date | null;
    endDate: Date | null;
    minLikes: number | null;
  }) => void;
}

export const IdeasFilter: React.FC<IdeasFilterProps> = ({
  categories = [],
  onFilterChange
}) => {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedPopularities, setSelectedPopularities] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const popularities = ["Mais populares", "Recentes"];

  const updateFilters = (updates: Partial<{
    categories: string[];
    popularities: string[];
    startDate: Date | null;
    endDate: Date | null;
  }>) => {
    const newCategories = updates.categories ?? selectedCategories;
    const newPopularities = updates.popularities ?? selectedPopularities;

    const newFilters = {
      categories: newCategories,
      startDate: updates.startDate ?? startDate,
      endDate: updates.endDate ?? endDate,
      minLikes: newPopularities.includes("Mais populares") ? 5 : null, // exemplo: >=5 curtidas
    };

    onFilterChange(newFilters);
  };

  const toggle = (
    value: string,
    selected: string[],
    setSelected: (v: string[]) => void,
    key: "categories" | "popularities"
  ) => {
    const updated = selected.includes(value)
      ? selected.filter((v) => v !== value)
      : [...selected, value];
    setSelected(updated);

    if (key === "categories") updateFilters({ categories: updated });
    else updateFilters({ popularities: updated });
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedPopularities([]);
    setStartDate(null);
    setEndDate(null);
    onFilterChange({
      categories: [],
      startDate: null,
      endDate: null,
      minLikes: null
    });
  };

  const renderTwoColumnCheckboxes = (
    items: string[],
    selected: string[],
    setSelected: (v: string[]) => void,
    key: "categories" | "popularities"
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
        title={<Typography variant="h6" sx={{ fontWeight: "bold" }}>Filtrar</Typography>}
        action={
          <IconButton onClick={clearFilters}>
            <CloseIcon />
          </IconButton>
        }
      />
      <Divider />
      <CardContent>
        {/* Categorias */}
        <Box mb={3}>
          <Typography variant="subtitle1" sx={{ fontWeight: "bold" }} gutterBottom>
            Categorias
          </Typography>
          {renderTwoColumnCheckboxes(categories, selectedCategories, setSelectedCategories, "categories")}
        </Box>

        {/* Popularidade */}
        <Box mb={3}>
          <Typography variant="subtitle1" sx={{ fontWeight: "bold" }} gutterBottom>
            Popularidade
          </Typography>
          {renderTwoColumnCheckboxes(popularities, selectedPopularities, setSelectedPopularities, "popularities")}
        </Box>

        {/* Data */}
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: "bold" }} gutterBottom>
            Data
          </Typography>
          <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={ptBR}>
            <DatePicker
              label="Data inicial"
              value={startDate}
              sx={{ mr: 1, mb: 1 }}
              onChange={(date) => {
                setStartDate(date);
                updateFilters({ startDate: date });
              }}
              renderInput={(params: any) => <TextField fullWidth {...params} sx={{ mb: 1 }} />}
            />
            <DatePicker
              label="Data final"
              value={endDate}
              onChange={(date) => {
                setEndDate(date);
                updateFilters({ endDate: date });
              }}
              renderInput={(params: any) => <TextField fullWidth {...params} />}
            />
          </LocalizationProvider>
        </Box>
      </CardContent>
    </Card>
  );
};

export default IdeasFilter;
