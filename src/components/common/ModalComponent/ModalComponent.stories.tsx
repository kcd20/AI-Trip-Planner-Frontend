import { Button } from '@mui/material';
import { Meta, StoryObj } from '@storybook/react-vite';
import { ComponentProps, useState } from 'react';

import ModalComponent from './ModalComponent';

const meta: Meta<typeof ModalComponent> = {
  title: 'Components/ModalComponent',
  component: ModalComponent,
};

export default meta;

type Story = StoryObj<typeof ModalComponent>;

/** the text the story controls; the rest is wired up below */
type TemplateArgs = Pick<
  ComponentProps<typeof ModalComponent>,
  'description' | 'actionText' | 'proceedText'
>;

const Template = (args: TemplateArgs) => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);

  const handleProceed = () => {
    // eslint-disable-next-line no-alert
    alert('Proceed action triggered!');
    setOpen(false);
  };

  const handleClose = () => {
    setOpen(false);
  };

  return (
    <>
      <Button variant="contained" onClick={handleOpen}>
        Show Modal
      </Button>
      <ModalComponent
        {...args}
        closeModal={handleClose}
        openModal={open}
        proceedAction={handleProceed}
      />
    </>
  );
};

export const Default: Story = {
  render: Template,
  args: {
    description: 'Are you sure you want to proceed?',
    actionText: 'This action is irreversible.',
  },
};

export const DiscardChanges: Story = {
  render: Template,
  args: {
    description: 'Discard unsaved changes?',
    actionText:
      "You have changes to this itinerary that you haven't saved. If you continue, they'll be lost.",
    proceedText: 'Discard changes',
  },
};
