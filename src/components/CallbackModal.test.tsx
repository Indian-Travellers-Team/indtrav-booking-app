import React from 'react';
import '@testing-library/jest-dom';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import CallbackModal from './CallbackModal';
import { sendCallbackRequest } from '../api/callbackService';

jest.mock('../api/callbackService');
const sendRequest = jest.mocked(sendCallbackRequest);

beforeEach(() => {
  sendRequest.mockReset();
});

test('sends the existing details and shows a confirmation only after success', async () => {
  let resolveRequest: () => void = () => {};
  sendRequest.mockReturnValue(
    new Promise<void>((resolve) => {
      resolveRequest = resolve;
    }),
  );
  const props = {
    show: true,
    onHide: jest.fn(),
    packageName: 'Mountain trip',
    packageId: 42,
  };
  const { rerender } = render(<CallbackModal {...props} />);

  fireEvent.change(screen.getByLabelText(/Your Name:/), {
    target: { value: '  Alex  ' },
  });
  fireEvent.change(screen.getByLabelText(/Mobile Number:/), {
    target: { value: ' 1234567890 ' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));

  expect(sendRequest).toHaveBeenCalledWith({
    package: 42,
    name: 'Alex',
    mobile: '1234567890',
    message: 'Requesting a quote for Mountain trip',
  });
  expect(screen.getByRole('button', { name: 'Sending...' })).toBeDisabled();
  expect(screen.queryByRole('status')).toBeNull();

  resolveRequest();
  expect(await screen.findByRole('status')).toHaveTextContent(
    'We will contact you as soon as possible',
  );
  expect(screen.getByRole('link', { name: '+91 7531887472' })).toHaveAttribute(
    'href',
    'tel:+917531887472',
  );
  expect(screen.getByText('Response as soon as possible')).toBeInTheDocument();

  rerender(<CallbackModal {...props} show={false} />);
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  rerender(<CallbackModal {...props} />);
  expect(await screen.findByLabelText(/Your Name:/)).toHaveValue('');
  expect(screen.queryByRole('status')).toBeNull();
});

test('keeps the form and details available when submission fails', async () => {
  const log = jest.spyOn(console, 'error').mockImplementation(() => {});
  sendRequest.mockRejectedValue(new Error('Network error'));
  render(
    <CallbackModal
      show
      onHide={jest.fn()}
      packageName="Mountain trip"
      packageId={42}
    />,
  );

  fireEvent.change(screen.getByLabelText(/Your Name:/), {
    target: { value: 'Alex' },
  });
  fireEvent.change(screen.getByLabelText(/Mobile Number:/), {
    target: { value: '1234567890' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Failed to send your quote request',
  );
  expect(screen.getByLabelText(/Your Name:/)).toHaveValue('Alex');
  expect(screen.getByRole('button', { name: 'Send Request' })).toBeEnabled();
  expect(screen.queryByRole('status')).toBeNull();
  log.mockRestore();
});

test('requires a nonblank name and mobile number before sending', () => {
  render(
    <CallbackModal
      show
      onHide={jest.fn()}
      packageName="Mountain trip"
      packageId={42}
    />,
  );
  const name = screen.getByLabelText(/Your Name:/);
  const mobile = screen.getByLabelText(/Mobile Number:/);

  fireEvent.change(name, { target: { value: '   ' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));
  expect(sendRequest).not.toHaveBeenCalled();
  expect(name).toBeInvalid();
  expect(mobile).toBeInvalid();
  expect(screen.getByText('Please enter your name.')).toBeVisible();
  expect(screen.getByText('Please enter your mobile number.')).toBeVisible();

  fireEvent.change(name, { target: { value: 'Alex' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));
  expect(sendRequest).not.toHaveBeenCalled();
  expect(name).toBeValid();
  expect(mobile).toBeInvalid();
});

test('requires a package selection and sends the selected package', async () => {
  sendRequest.mockResolvedValue();
  render(
    <CallbackModal
      show
      onHide={jest.fn()}
      packages={[
        { id: 42, name: 'Mountain trip', slug: 'mountain' },
        { id: 53, name: 'Valley trip', slug: 'valley' },
      ]}
    />,
  );
  const packageSelect = screen.getByLabelText(/Package:/);
  expect(packageSelect).toHaveValue('');
  expect(screen.getByLabelText('Message:')).toHaveValue('');
  fireEvent.change(screen.getByLabelText(/Your Name:/), {
    target: { value: 'Alex' },
  });
  fireEvent.change(screen.getByLabelText(/Mobile Number:/), {
    target: { value: '1234567890' },
  });
  fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));
  expect(sendRequest).not.toHaveBeenCalled();
  expect(screen.getByText('Please select a package.')).toBeVisible();

  fireEvent.change(packageSelect, { target: { value: '53' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send Request' }));
  await waitFor(() =>
    expect(sendRequest).toHaveBeenCalledWith({
      package: 53,
      name: 'Alex',
      mobile: '1234567890',
      message: 'Requesting a quote for Valley trip',
    }),
  );
  expect(await screen.findByRole('status')).toBeVisible();
});
