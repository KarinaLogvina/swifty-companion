OS := $(shell uname -s)

# Linux without Android Studio (school): keep big files next to the project,
# so clone it on a large disk, not in a small home folder.
ifeq ($(OS)-$(wildcard $(HOME)/Android/Sdk),Linux-)
B := $(abspath $(CURDIR)/..)/swifty-tools
export npm_config_cache := $(B)/npm-cache
export JAVA_HOME := $(B)/jdk
export ANDROID_HOME := $(B)/sdk
export ANDROID_USER_HOME := $(B)/android-user
export ANDROID_AVD_HOME := $(B)/android-user/avd
export PATH := $(B)/jdk/bin:$(B)/sdk/platform-tools:$(B)/sdk/emulator:$(B)/sdk/cmdline-tools/latest/bin:$(PATH)
else ifeq ($(OS),Darwin)
export ANDROID_HOME ?= $(HOME)/Library/Android/sdk
else
export ANDROID_HOME ?= $(HOME)/Android/Sdk
endif

EMULATOR := $(ANDROID_HOME)/emulator/emulator
CMDLINE_ZIP := commandlinetools-linux-17093898_latest.zip
IMAGE := system-images;android-36;google_apis;x86_64

.DEFAULT_GOAL := help
.PHONY: help install env start ios android emulator check clean setup-android

help:
	@echo "make install        install libraries and create .env"
	@echo "make start          start the server, scan the QR code with a phone"
	@echo "make ios            run in the iOS Simulator (Mac with Xcode)"
	@echo "make emulator       start the Android emulator"
	@echo "make android        run in the Android emulator or a USB phone"
	@echo "make check          check the TypeScript types"
	@echo "make clean          remove installed libraries and caches"
	@echo "make setup-android  Linux only: download Java and the Android emulator"

install: node_modules env

node_modules: package.json package-lock.json
	npm install
	@touch node_modules

env:
	@test -f .env || cp .env.example .env
	@if grep -q your_application .env; then echo "Now put your 42 UID and SECRET in .env"; fi

start: install
	npx expo start --clear

ios: install
	npx expo start --ios

android: install
	npx expo start --localhost --android

emulator:
	@test -x "$(EMULATOR)" || { echo "No emulator. On a school Linux computer run: make setup-android"; exit 1; }
	@avd=$$($(EMULATOR) -list-avds | grep -v INFO | head -1); \
	test -n "$$avd" || { echo "No virtual device. Create one first."; exit 1; }; \
	echo "Starting $$avd"; nohup $(EMULATOR) -avd $$avd >/dev/null 2>&1 &

check: install
	npx tsc --noEmit

clean:
	rm -rf node_modules .expo

setup-android:
	@test -n "$(B)" || { echo "Only for Linux without Android Studio."; exit 1; }
	mkdir -p $(B)/jdk $(B)/sdk/cmdline-tools $(ANDROID_AVD_HOME) $(B)/expo
	test -e $(HOME)/.expo || ln -s $(B)/expo $(HOME)/.expo
	test -x $(B)/jdk/bin/java || curl -fL "https://api.adoptium.net/v3/binary/latest/21/ga/linux/x64/jdk/hotspot/normal/eclipse" | tar xz -C $(B)/jdk --strip-components=1
	test -x $(B)/sdk/cmdline-tools/latest/bin/sdkmanager || { \
		curl -fLo $(B)/cmdline.zip https://dl.google.com/android/repository/$(CMDLINE_ZIP) && \
		unzip -qo $(B)/cmdline.zip -d $(B)/sdk/cmdline-tools && \
		mv $(B)/sdk/cmdline-tools/cmdline-tools $(B)/sdk/cmdline-tools/latest; }
	sdkmanager --licenses
	sdkmanager "platform-tools" "emulator" "$(IMAGE)"
	test -d $(ANDROID_AVD_HOME)/pixel.avd || avdmanager create avd -n pixel -d pixel_7 -k "$(IMAGE)"
