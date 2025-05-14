import React from 'react';
import {
  Container,
  Paper,
  Typography,
  Box,
  Button,
  IconButton,
  Tooltip,
} from '@mui/material';
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';

const ResourceLayout = ({
  title,
  children,
  onAdd,
  onEdit,
  onDelete,
  selectedItem,
  showActions = true,
}) => {
  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: 3,
          background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
        }}
      >
        <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography
            variant="h4"
            sx={{
              color: 'primary.main',
              fontWeight: 700,
              letterSpacing: '-0.5px',
            }}
          >
            {title}
          </Typography>
          {showActions && (
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={onAdd}
              sx={{
                background: 'linear-gradient(45deg, #FF6B6B 30%, #FF8E8E 90%)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #E64A4A 30%, #FF6B6B 90%)',
                },
              }}
            >
              Add New
            </Button>
          )}
        </Box>

        {children}

        {showActions && selectedItem && (
          <Box
            sx={{
              mt: 2,
              p: 2,
              borderRadius: 2,
              backgroundColor: 'rgba(255, 107, 107, 0.05)',
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 1,
            }}
          >
            <Tooltip title="Edit">
              <IconButton
                onClick={() => onEdit(selectedItem)}
                sx={{
                  color: 'primary.main',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 107, 107, 0.1)',
                  },
                }}
              >
                <EditIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Delete">
              <IconButton
                onClick={() => onDelete(selectedItem.id)}
                sx={{
                  color: 'error.main',
                  '&:hover': {
                    backgroundColor: 'rgba(211, 47, 47, 0.1)',
                  },
                }}
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default ResourceLayout; 