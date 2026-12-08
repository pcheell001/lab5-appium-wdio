
const APP_PACKAGE = 'io.appium.android.apis';

const MAIN_ACTIVITY = `${APP_PACKAGE}.ApiDemos`;

// Ожидаем перехода к нужному экрану
async function waitForActivity(activityName) {
  await browser.waitUntil(
    async () => {
      const currentActivity = await driver.getCurrentActivity();
      return currentActivity.includes(activityName);
    },
    {
      timeout: 15000,
      interval: 300,
      timeoutMsg: `Не удалось открыть Activity: ${activityName}`
    }
  );
}

// Поиск элемента по его тексту средствами Android UIAutomator
function findByText(text) {
  return $(`android=new UiSelector().text("${text}")`);
}

describe('ЛР5: Android API Demos (Appium 2 + WDIO 8)', () => {

  // Перед каждым тестом возвращаемся на главный экран
  beforeEach(async () => {

    await driver.execute('mobile: startActivity', {
      component: `${APP_PACKAGE}/${MAIN_ACTIVITY}`,
      stop: true,
      wait: true
    });

    await expect($('~Views')).toBeDisplayed();
  });


  // ТЕСТ №1: Auto Complete
  it('Views → Auto Complete → Screen Top: ввод и проверка страны', async () => {

    // Стратегия 1: Accessibility ID
    await $('~Views').click();

    // Стратегия 2: Android UIAutomator
    await findByText('Auto Complete').click();

    // Стратегия 3: XPath
    await $('//android.widget.TextView[@text="1. Screen Top"]').click();

    // Стратегия 4: Resource ID
    const inputById = $(
      'id=io.appium.android.apis:id/edit'
    );

    await expect(inputById).toBeDisplayed();

    // Поиск по имени класса
    const inputByClass = $(
      'android=new UiSelector().className("android.widget.AutoCompleteTextView")'
    );

    // Поиск через XPath с resource-id
    const inputByXPath = $(
      '//android.widget.AutoCompleteTextView[@resource-id="io.appium.android.apis:id/edit"]'
    );

    await expect(inputByClass).toBeDisplayed();
    await expect(inputByXPath).toBeDisplayed();

    // Вводим название страны
    const country = 'Ukraine';

    await inputById.setValue(country);

    // Проверяем введённое значение
    await expect(inputById).toHaveText(country);
    await expect(inputByXPath).toHaveText(country);

  });


  // ТЕСТ №2: Animation → Bouncing Balls
  it('Animation → Bouncing Balls: открытие и запуск анимации', async () => {

    // Открываем раздел Animation
    await $('~Animation').click();

    // Находим вложенный пункт Bouncing Balls
    const bouncingBalls = findByText('Bouncing Balls');

    await expect(bouncingBalls).toBeDisplayed();

    // Нажимаем именно на Bouncing Balls
    await bouncingBalls.click();

    // Проверяем, что открылась Activity BouncingBalls
    await waitForActivity('BouncingBalls');

    // Получаем размеры экрана эмулятора
    const screen = await driver.getWindowSize();

    // Выбираем точку внутри области анимации
    const x = Math.round(screen.width * 0.5);
    const y = Math.round(screen.height * 0.3);

    // Касаемся экрана: приложение создаёт анимированный шарик
    await driver.execute('mobile: clickGesture', {
      x: x,
      y: y
    });

    // Даём анимации немного времени для отображения
    await browser.pause(500);

    // Проверяем, что приложение осталось на экране BouncingBalls
    await waitForActivity('BouncingBalls');

    console.log('Bouncing Balls: экран открыт, касание выполнено');

  });


  // ТЕСТ №3: App → Alert Dialogs
  it('App → Alert Dialogs: открытие и проверка диалогового окна', async () => {

    // Открываем раздел App
    await $('~App').click();

    // Находим Alert Dialogs
    const alertDialogs = findByText('Alert Dialogs');

    await expect(alertDialogs).toBeDisplayed();

    // Нажимаем на Alert Dialogs
    await alertDialogs.click();

    // Проверяем открытие Activity AlertDialogSamples
    await waitForActivity('AlertDialogSamples');

    // Находим пример диалогового окна по Resource ID
    const dialogExample = $(
      'id=io.appium.android.apis:id/two_buttons'
    );

    await expect(dialogExample).toBeDisplayed();

    // Нажимаем на пример OK Cancel dialog with a message
    await dialogExample.click();

    // Находим кнопки стандартного Android-диалога
    const okButton = $('id=android:id/button1');
    const cancelButton = $('id=android:id/button2');

    // Проверяем, что обе кнопки действительно появились
    await expect(okButton).toBeDisplayed();
    await expect(cancelButton).toBeDisplayed();

    // Нажимаем Cancel
    await cancelButton.click();

    // Проверяем, что диалог закрылся
    await browser.waitUntil(
      async () => {
        const cancelVisible = await $('id=android:id/button2')
          .isDisplayed()
          .catch(() => false);

        return !cancelVisible;
      },
      {
        timeout: 10000,
        interval: 300,
        timeoutMsg: 'Диалоговое окно не закрылось после Cancel'
      }
    );

    // Проверяем возвращение к списку примеров
    await expect(dialogExample).toBeDisplayed();

    console.log('Alert Dialogs: диалог открыт, Cancel нажат');

  });

});
