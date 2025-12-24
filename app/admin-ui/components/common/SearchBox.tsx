import React from 'react';
import { TextField, TextFieldProps } from '@mui/material';

export default function SearchBox(props: TextFieldProps) {
  return <TextField variant="outlined" size="small" {...props} />;
}
