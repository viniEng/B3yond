import React from 'react';
import { TextField, InputAdornment } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

interface SearchInputProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  sx?: object;
}

const SearchInput: React.FC<SearchInputProps> = ({ value, onChange, placeholder = 'Buscar...', sx }) => (
    <TextField
        variant="filled"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        sx={{
            mb: 6,
            width: { xs: '100%', sm: '100%', md: '50%' },
            '& .MuiFilledInput-root': {
            '&:before': { borderBottomColor: '#01B1E6' },
            '&:hover:before': { borderBottomColor: '#01B1E6' },
            '&.Mui-focused:after': { borderBottomColor: '#01B1E6' },
            },
            ...sx,
        }}
        InputProps={{
            endAdornment: (
            <InputAdornment position="end">
                <SearchIcon sx={{ color: '#01B1E6' }} />
            </InputAdornment>
            ),
        }}
    />
);

export default SearchInput;