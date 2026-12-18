BUNDLE = npx tsx tools/bundle/cli.ts

all: build

# npm install removes node_modules/pxtcli.json, which pxt target writes and pxt needs.
setup:
	npm install
	pxt target arcade

test:
	npx vitest run --passWithNoTests

bundle:
	$(BUNDLE) bundle

build: bundle
	pxt build --hw samd51
	$(BUNDLE) check-flash built/binary.uf2

# Copy the bundle onto an ARCADE Max in bootloader mode (any mounted UF2 drive).
install: build
	@drive=$$(dirname "$$(ls /Volumes/*/INFO_UF2.TXT 2>/dev/null | head -1)"); \
	if [ "$$drive" = "." ]; then \
		echo "No device found. Plug in the ARCADE Max and double-press reset."; exit 1; \
	fi; \
	echo "Copying built/binary.uf2 to $$drive"; \
	cp built/binary.uf2 "$$drive/"

.PHONY: all setup test bundle build install
