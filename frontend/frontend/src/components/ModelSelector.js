// src/components/ModelSelector.js
import React from 'react';
import {
  Box,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
} from '@mui/material';

const PROVIDERS = [
  { value: 'openai', label: 'OpenAI', color: '#10a37f' },
  { value: 'anthropic', label: 'Anthropic', color: '#7c3aed' },
  { value: 'google', label: 'Google', color: '#4285f4' },
];

const ModelSelector = ({
  provider,
  model,
  availableModels,
  onProviderChange,
  onModelChange,
}) => {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <FormControl size="small" sx={{ minWidth: 120 }}>
        <InputLabel>Provider</InputLabel>
        <Select
          value={provider}
          onChange={(e) => onProviderChange(e.target.value)}
          label="Provider"
        >
          {PROVIDERS.map((p) => (
            <MenuItem key={p.value} value={p.value}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <span
                  style={{
                    display: 'inline-block',
                    width: 10,
                    height: 10,
                    borderRadius: '50%',
                    backgroundColor: p.color,
                  }}
                />
                {p.label}
              </Box>
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ minWidth: 150 }}>
        <InputLabel>Model</InputLabel>
        <Select
          value={model}
          onChange={(e) => onModelChange(e.target.value)}
          label="Model"
        >
          {availableModels.map((m) => (
            <MenuItem key={m} value={m}>
              {m}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
};

export default ModelSelector;