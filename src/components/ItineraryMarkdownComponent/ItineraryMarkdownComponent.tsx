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
const components: Components = {
  h1: ({ children }) => (
    <Typography component="h2" fontWeight={700} mb={2} mt={3} variant="h5">
      {children}
    </Typography>
  ),
  h2: ({ children }) => (
    <Typography component="h3" fontWeight={700} mb={1.5} mt={3} variant="h6">
      {children}
    </Typography>
  ),
  h3: ({ children }) => (
    <Typography component="h3" fontWeight={700} mb={1.5} mt={3} variant="h6">
      {children}
    </Typography>
  ),
  h4: ({ children }) => (
    <Typography
      component="h4"
      fontWeight={700}
      mb={1}
      mt={2}
      variant="subtitle1"
    >
      {children}
    </Typography>
  ),
  p: ({ children }) => (
    <Typography mb={1.5} variant="body1">
      {children}
    </Typography>
  ),
  ul: ({ children }) => (
    <Box component="ul" sx={{ pl: 3, mt: 0, mb: 1.5 }}>
      {children}
    </Box>
  ),
  ol: ({ children }) => (
    <Box component="ol" sx={{ pl: 3, mt: 0, mb: 1.5 }}>
      {children}
    </Box>
  ),
  li: ({ children }) => (
    <Typography component="li" sx={{ mb: 0.75 }} variant="body1">
      {children}
    </Typography>
  ),
  hr: () => <Divider sx={{ my: 3 }} />,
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
    <Box
      data-testid="ItineraryMarkdownComponent"
      sx={{ '& > :first-of-type': { mt: 0 } }}
    >
      <Markdown components={components}>{markdown}</Markdown>
    </Box>
  );
};

export default ItineraryMarkdownComponent;
