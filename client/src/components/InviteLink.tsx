import { Button, Clipboard, Flex, Input, Stack, Text } from '@chakra-ui/react';

interface Props {
  email: string;
  isEmailSent: boolean;
  url: string | undefined;
}

const InviteLink = ({ email, isEmailSent, url }: Props) => (
  <Stack
    gap={2}
    p={4}
    bg="accent.subtle"
    borderRadius="control"
    role="status"
    fontSize="sm"
  >
    <Text fontWeight="medium">
      {isEmailSent
        ? `Лист із запрошенням надіслано на ${email}`
        : `Запрошення для ${email} створено, але лист не надіслано`}
    </Text>
    {url && (
      <>
        <Clipboard.Root value={url}>
          <Flex gap={2}>
            <Input
              size="sm"
              readOnly
              value={url}
              aria-label="Посилання-запрошення"
              onFocus={event => event.target.select()}
            />
            <Clipboard.Trigger asChild>
              <Button size="sm">
                <Clipboard.Indicator copied="Скопійовано">
                  Копіювати
                </Clipboard.Indicator>
              </Button>
            </Clipboard.Trigger>
          </Flex>
        </Clipboard.Root>
        <Text color="ui.secondary">
          {isEmailSent
            ? 'Посилання показується лише один раз.'
            : 'Надішліть посилання самостійно. Воно показується лише один раз.'}
        </Text>
      </>
    )}
  </Stack>
);

export default InviteLink;
