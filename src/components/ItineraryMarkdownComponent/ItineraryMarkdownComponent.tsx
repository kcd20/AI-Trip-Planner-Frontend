import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import { FC } from 'react';
import Markdown, { Components } from 'react-markdown';

/**
 * Maps the markdown the model returns onto MUI typography.
 * react-markdown ignores raw HTML by default, so model output
 * cannot inject markup into the page.
 */
const headingSx = { mt: 0, mb: 1, '* + &': { mt: 2.5 } };

const components: Components = {
  h1: ({ children }) => (
    <Typography component="h3" sx={headingSx} variant="subtitle1">
      {children}
    </Typography>
  ),
  h2: ({ children }) => (
    <Typography component="h3" sx={headingSx} variant="subtitle1">
      {children}
    </Typography>
  ),
  h3: ({ children }) => (
    <Typography component="h3" sx={headingSx} variant="subtitle1">
      {children}
    </Typography>
  ),
  h4: ({ children }) => (
    <Typography component="h4" sx={headingSx} variant="subtitle1">
      {children}
    </Typography>
  ),
  p: ({ children }) => (
    <Typography sx={{ mb: 1.5, '&:last-child': { mb: 0 } }} variant="body1">
      {children}
    </Typography>
  ),
  ul: ({ children }) => (
    <Box
      component="ul"
      sx={{ pl: 2.75, mt: 0, mb: 1.5, '&:last-child': { mb: 0 } }}
    >
      {children}
    </Box>
  ),
  ol: ({ children }) => (
    <Box
      component="ol"
      sx={{ pl: 2.75, mt: 0, mb: 1.5, '&:last-child': { mb: 0 } }}
    >
      {children}
    </Box>
  ),
  li: ({ children }) => (
    <Typography
      component="li"
      sx={{
        mb: 1,
        pl: 0.5,
        '&::marker': { color: 'secondary.main' },
        '& > ul, & > ol': { mt: 1 },
      }}
      variant="body1"
    >
      {children}
    </Typography>
  ),
  strong: ({ children }) => (
    <Box component="strong" sx={{ fontWeight: 700, color: 'text.primary' }}>
      {children}
    </Box>
  ),
  hr: () => <Divider sx={{ my: 2.5, borderColor: '#E9ECF1' }} />,
  a: ({ children, href }) => (
    <Link href={href} rel="noopener noreferrer" target="_blank">
      {children}
    </Link>
  ),
};

interface ItineraryMarkdownComponentProps {
  markdown: string;
}

const ItineraryMarkdownComponent: FC<ItineraryMarkdownComponentProps> = ({
  markdown,
}) => {
  return (
    <Box data-testid="ItineraryMarkdownComponent" sx={{ maxWidth: '68ch' }}>
      <Markdown components={components}>{markdown}</Markdown>
    </Box>
  );
};

export default ItineraryMarkdownComponent;
