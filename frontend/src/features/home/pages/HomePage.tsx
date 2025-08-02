import { useState } from 'react';
import { Button, Container, Typography } from '@mui/material';

export default function HomePage() {
  const [count, setCount] = useState(0);

  return (
    <Container sx={{ textAlign: 'center', py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Home
      </Typography>
      <Button variant="contained" onClick={() => setCount(count + 1)}>
        Count is {count}
      </Button>
    </Container>
  );
}
